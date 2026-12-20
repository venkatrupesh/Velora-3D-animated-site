export const products = [
  ["oud10", "Oud Absolu", 10, 49, "p0"],
  ["oud50", "Oud Absolu", 50, 169, "p1"],
  ["oud100", "Oud Absolu", 100, 249, "p2"],
  ["rose50", "Rose Velours", 50, 169, "rose"],
  ["cedrat50", "Cédrat Verde", 50, 169, "citrus"],
  ["rose10", "Rose Velours", 10, 49, "rose10"],
  ["rose100", "Rose Velours", 100, 249, "rose100"],
  ["cedrat10", "Cédrat Verde", 10, 49, "citrus10"],
  ["cedrat100", "Cédrat Verde", 100, 249, "citrus100"],
].map(([sku, name, ml, price, image]) => ({
  sku,
  name,
  ml,
  price,
  image: "/" + image + ".webp",
}));

// Retain the original five cart positions, grouped here by scent and volume.
export const variants = [[0,1,2], [5,3,6], [7,4,8]];
export const limit = 10;
export function restoreCart(input) {
  return products.map((_, i) =>
    Number.isInteger(input?.[i]) ? Math.max(0, Math.min(limit, input[i])) : 0,
  );
}
