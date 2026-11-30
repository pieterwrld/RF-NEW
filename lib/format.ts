/** Prijzen komen in centen uit WooCommerce. */
export function euro(cents: number) {
  return "€" + (cents / 100).toFixed(2).replace(".", ",");
}

export function euroShort(cents: number) {
  const v = cents / 100;
  return "€" + (Number.isInteger(v) ? v.toString() : v.toFixed(2).replace(".", ","));
}

export function discount(regular: number, price: number) {
  if (!regular || regular <= price) return 0;
  return Math.round((1 - price / regular) * 100);
}

/** "Stone Island Logo Sweater Black" met merk "Stone Island" wordt
 *  "Logo Sweater Black". Het merk staat er los boven. */
export function stripBrand(name: string, brand: string) {
  if (!brand) return name;
  const n = name.trim();
  if (n.toLowerCase().startsWith(brand.toLowerCase())) {
    const rest = n.slice(brand.length).trim();
    return rest || n;
  }
  return n;
}
