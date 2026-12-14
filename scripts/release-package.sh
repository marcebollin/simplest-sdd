#!/usr/bin/env bash
set -euo pipefail

plan=$(node scripts/release-version.mjs)
if [[ -z "$plan" ]]; then
  echo "No changes to the published package."
  exit 0
fi

mapfile -t tags <<< "$plan"
tag=${tags[0]}
version=${tag#v}
previous_tag=${tags[1]:-}

if gh release view "$tag" >/dev/null 2>&1; then
  echo "$tag is already released."
  exit 0
fi
if [[ -n "$previous_tag" ]] && ! gh release view "$previous_tag" >/dev/null; then
  echo "Rerun the release workflow for $previous_tag to finish publishing it first." >&2
  exit 1
fi

npm version "$version" --no-git-tag-version --allow-same-version --ignore-scripts
npm test

release_dir=$(mktemp -d)
trap 'rm -rf "$release_dir"' EXIT
packed=$(npm pack --ignore-scripts --pack-destination "$release_dir" --json)
archive=$(jq -er '.[0].filename' <<< "$packed")
integrity=$(jq -er '.[0].integrity' <<< "$packed")
tar -xzf "$release_dir/$archive" -C "$release_dir"
cli="$release_dir/package/bin/simplest-sdd.mjs"
test "$(node "$cli" --version)" = "$version"
for command in init update remove; do
  node "$cli" "$command" --cwd "$release_dir" > /dev/null
done

# Reserve the version after validation. A failed publish can resume at the same tag.
if [[ -n "$previous_tag" ]]; then
  git tag "$tag"
  git push origin "refs/tags/$tag"
fi

registry_field() {
  local result
  if result=$(npm view "$1" "$2" --registry "$3" --prefer-online --json --loglevel=silent); then
    jq -r '. // empty' <<< "$result"
  elif ! jq -e '.error.code == "E404"' <<< "$result" >/dev/null; then
    printf '%s\n' "$result" >&2
    return 1
  fi
}

public_registry=https://registry.npmjs.org
published_version=$(registry_field "simplest-sdd@$version" version "$public_registry")
if [[ -z "$published_version" ]]; then
  npm publish --ignore-scripts --access public --registry "$public_registry"
else
  # npm can omit gitHead for a publish from a linked worktree.
  published_commit=$(registry_field "simplest-sdd@$version" gitHead "$public_registry")
  published_integrity=$(registry_field "simplest-sdd@$version" dist.integrity "$public_registry")
  if [[ -n "$published_commit" && "$published_commit" != "$(git rev-parse "$tag^{commit}")" ]]; then
    echo "npm already associates $version with a different commit." >&2
    exit 1
  fi
  if [[ "$published_integrity" != "$integrity" ]]; then
    echo "npm already has different package contents for $version." >&2
    exit 1
  fi
fi

github_registry=https://npm.pkg.github.com
scoped_name="@${GITHUB_REPOSITORY_OWNER,,}/simplest-sdd"
github_npmrc="$release_dir/github.npmrc"
printf '%s\n' '//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}' > "$github_npmrc"
export NPM_CONFIG_USERCONFIG="$github_npmrc"
export NODE_AUTH_TOKEN="$GH_TOKEN"

github_version=$(registry_field "$scoped_name@$version" version "$github_registry")
if [[ "$github_version" != "$version" ]]; then
  npm pkg set "name=$scoped_name" "publishConfig.registry=$github_registry"
  npm publish --ignore-scripts --registry "$github_registry"
fi

gh release create "$tag" --verify-tag --generate-notes --latest
