import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
/**
 * Format price with comma separators and fixed decimal places
 * @param price - The price as number or string
 * @param decimals - Number of decimal places (default: 2)
 * @returns Formatted price string with commas
 * @example formatPrice(10000.5) => "10,000.50"
 */
export function formatPrice(
  price: number | string,
  decimals: number = 2,
): string {
  const num = Number(price);
  if (isNaN(num)) return "0.00";

  return num.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}
