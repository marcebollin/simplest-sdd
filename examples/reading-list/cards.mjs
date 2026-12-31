export function ItemCard(item, size) {
  const href = `/items/${item.id}`;
  return { size, label: item.title, href };
}

export const library = item => ItemCard(item, "regular");
export const search = item => ItemCard(item, "compact");
export const partner = item => ItemCard(item, "compact");
