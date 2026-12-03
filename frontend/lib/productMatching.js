function normalize(value) {
  return String(value || '').trim().toLowerCase();
}

function pricesEqual(a, b) {
  return Math.abs(Number(a) - Number(b)) < 0.005;
}

export function findMatchingProduct(products, details) {
  const costPrice = Number(details.costPrice || 0);
  const sellingPrice = Number(details.sellingPrice);

  return products.find((product) =>
    normalize(product.name) === normalize(details.name) &&
    normalize(product.size) === normalize(details.size) &&
    normalize(product.color) === normalize(details.color) &&
    pricesEqual(product.cost_price, costPrice) &&
    pricesEqual(product.selling_price, sellingPrice)
  );
}
