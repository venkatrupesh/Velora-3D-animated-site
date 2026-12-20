export const products = [
  ["oud10", "Oud Absolu", 10, 49, "p0"],
  ["oud50", "Oud Absolu", 50, 169, "p1"],
  ["oud100", "Oud Absolu", 100, 249, "p2"],
  ["rose50", "Rose Velours", 50, 169, "rose"],
  ["cedrat50", "Cédrat Verde", 50, 169, "citrus"],
].map(([sku, name, ml, price, image]) => ({
  sku,
  name,
  ml,
  price,
  image: "/" + image + ".webp",
}));

export const limit = 10;
export function restoreCart(input) {
  return products.map((_, i) =>
    Number.isInteger(input?.[i]) ? Math.max(0, Math.min(limit, input[i])) : 0,
  );
}
