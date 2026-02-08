/**
 * Calculate discount percentage from MRP and selling price
 * Returns null if inputs are invalid to prevent NaN/Infinity in UI
 */
export function calculateDiscountPercentage(mrp: number | null | undefined, price: number): number | null {
  if (!mrp || mrp <= 0 || price <= 0 || mrp < price) {
    return null;
  }
  
  const discount = ((mrp - price) / mrp) * 100;
  return Math.round(discount * 10) / 10; // Round to 1 decimal place
}

/**
 * Format discount percentage for display
 */
export function formatDiscount(discount: number | null): string {
  if (discount === null || discount === 0) {
    return '—';
  }
  return `${discount}%`;
}

/**
 * Get effective MRP for a product (fallback to price if MRP is invalid)
 */
export function getEffectiveMRP(product: { mrp?: number | null; price: number }): number {
  if (product.mrp && product.mrp > 0 && product.mrp >= product.price) {
    return product.mrp;
  }
  return product.price;
}

/**
 * Calculate cart-level totals
 */
export interface CartTotals {
  totalMRP: number;
  totalDiscount: number;
  totalDiscountPercent: number | null;
}

export function calculateCartTotals(
  cartItems: Array<{ quantity: number; product: { mrp?: number | null; price: number } }>
): CartTotals {
  let totalMRP = 0;
  let totalDiscount = 0;

  for (const item of cartItems) {
    const effectiveMRP = getEffectiveMRP(item.product);
    const itemMRP = effectiveMRP * item.quantity;
    const itemPrice = item.product.price * item.quantity;
    const itemDiscount = Math.max(0, itemMRP - itemPrice);

    totalMRP += itemMRP;
    totalDiscount += itemDiscount;
  }

  const totalDiscountPercent = totalMRP > 0 ? (totalDiscount / totalMRP) * 100 : null;

  return {
    totalMRP,
    totalDiscount,
    totalDiscountPercent,
  };
}

/**
 * Format currency in INR with two decimals
 */
export function formatINR(amount: number): string {
  return `₹${amount.toFixed(2)}`;
}
