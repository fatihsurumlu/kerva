const tryFormatter = new Intl.NumberFormat("tr-TR", {
  style: "currency",
  currency: "TRY",
  minimumFractionDigits: 2,
});

// Prisma Decimal, number veya string kabul eder: 1299.9 -> "₺1.299,90"
export function formatPrice(value: { toString(): string } | number): string {
  return tryFormatter.format(Number(value.toString()));
}

export function discountPercent(price: number, compareAt: number | null): number | null {
  if (!compareAt || compareAt <= price) return null;
  return Math.round(((compareAt - price) / compareAt) * 100);
}
