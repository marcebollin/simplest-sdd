# Deployment and releases

The GitHub repository's Packages panel lists `@marcebollin/simplest-sdd`, a copy of the CLI published to GitHub's npm registry. The package on npmjs.org remains `simplest-sdd`, and the usual `npx simplest-sdd@latest` commands keep using npmjs.org.

Push to `main` to deploy the site through Cloudflare Workers Builds and run the [release workflow](../.github/workflows/release.yml). When files shipped in the npm package change, the workflow tests and publishes a patch release to npm and GitHub Packages, then creates the GitHub Release. To request a larger bump, set the intended version in `package.json` before pushing. The released version lives in the packages and Git tag. The version in the development checkout acts as a minimum. Website-only changes deploy without a package release.

## One-time setup

1. In [Cloudflare Workers & Pages](https://dash.cloudflare.com/), open the existing `simplest-sdd` Worker. Under **Settings → Builds**, connect `marcebollin/simplest-sdd` on `main`. Use the repository root, set the build command to `npm test` and the deploy command to `pnpm run deploy`. Disable preview builds if only `main` should deploy. The deploy command builds the static site, uploads it and checks the files served from `sd2.marcebollin.com`.
2. In the [npm package settings](https://www.npmjs.com/package/simplest-sdd/access), add a GitHub Actions [trusted publisher](https://docs.npmjs.com/trusted-publishers/) for owner `marcebollin`, repository `simplest-sdd` and workflow `release.yml`. Leave the environment blank and enable **Allow npm publish**. Set this up when the workflow exists on GitHub and is ready for its first publish. npm requires that first publish within two days. GitHub Packages uses the built-in workflow token.

## Retry a failed release

Rerun the failed GitHub Actions job on its original commit. The workflow reuses that commit's tag and checks both registries before trying to publish. Once both packages are available, it creates the GitHub Release. A newer package release waits for that recovery if the previous tag is still missing its release.

The workflow scopes the GitHub Packages copy in the runner's checkout. The public npm and GitHub Packages releases share a version.

## First publication visibility

GitHub Packages initially creates npm packages as private. To display the package to everyone, open the package's **Package settings**, then **Danger Zone → Change visibility → Public**. Its `repository` metadata links it to this repository.

Even public packages in GitHub's npm registry require authentication to install. npmjs.org remains the easiest installation option for users.

See GitHub's [npm registry documentation](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-npm-registry) and [package access and visibility documentation](https://docs.github.com/en/packages/learn-github-packages/configuring-a-packages-access-control-and-visibility).
