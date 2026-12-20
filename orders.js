import { products, restoreCart } from "./catalog.js";

export const totalOf = (cart) =>
  cart.reduce((sum, n, i) => sum + n * products[i].price, 0);
export function receipt(cart, mode, id, shipping = 0) {
  return {
    id,
    mode,
    date: Date.now(),
    shipping,
    total: totalOf(cart) + shipping,
    lines: products.flatMap(({ sku, name, price, ml, image }, i) =>
      cart[i] ? [{ sku, name, price, ml, image, qty: cart[i] }] : [],
    ),
  };
}
export function reorder(lines) {
  return restoreCart(
    products.map((p) => lines.find((l) => l.sku === p.sku)?.qty || 0),
  );
}
export function readList(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}
export function saveList(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
