/**
 * Formats a number into Uzbek Soum currency format
 * e.g., 15499000 -> "15 499 000 so'm"
 */
export function formatPrice(price: number): string {
  return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + " so'm";
}

/**
 * Calculates discount percentage
 */
export function calculateDiscount(originalPrice: number, discountedPrice: number): number {
  if (originalPrice <= 0) return 0;
  const diff = originalPrice - discountedPrice;
  return Math.round((diff / originalPrice) * 100);
}
