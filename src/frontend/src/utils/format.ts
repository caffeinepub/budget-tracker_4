/**
 * Format a bigint (cents) as a currency string.
 * Accepts an optional ISO 4217 currency code (defaults to "USD").
 */
export function formatCurrency(cents: bigint, currency: string = "USD"): string {
  const amount = Number(cents) / 100;
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    // Fallback to USD if the currency code is invalid
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  }
}

/**
 * Format a bigint nanosecond timestamp as a readable date
 */
export function formatTimestamp(ns: bigint): string {
  const ms = Number(ns / 1_000_000n);
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(ms));
}

/**
 * Convert a dollar string (e.g. "1234.56") to bigint cents
 */
export function dollarsToCents(dollars: string): bigint {
  const num = parseFloat(dollars);
  if (isNaN(num)) return 0n;
  return BigInt(Math.round(num * 100));
}

/**
 * Convert bigint cents to a dollar string for display in inputs
 */
export function centsToDisplayDollars(cents: bigint): string {
  return (Number(cents) / 100).toFixed(2);
}

/**
 * Get spending level: "green" | "yellow" | "red"
 */
export function getSpendingLevel(spent: number, allocated: number): "green" | "yellow" | "red" {
  if (allocated === 0) return "green";
  const ratio = spent / allocated;
  if (ratio >= 0.9) return "red";
  if (ratio >= 0.7) return "yellow";
  return "green";
}

/**
 * Get percentage (0-100) capped at 100
 */
export function getSpendingPercent(spent: bigint, total: bigint): number {
  if (total === 0n) return 0;
  const pct = (Number(spent) / Number(total)) * 100;
  return Math.min(100, Math.max(0, pct));
}

/**
 * Get current timestamp as bigint nanoseconds
 */
export function nowNs(): bigint {
  return BigInt(Date.now()) * 1_000_000n;
}
