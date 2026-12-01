// Form girişlerini kontrol eden küçük yardımcılar.

// "1299,90", "1.299,90", "1299.90" gibi yazımları sayıya çevirir. Geçersizse NaN döner.
export function parseDecimal(value: FormDataEntryValue | null | undefined): number {
  let s = String(value ?? "").trim().replace(/\s/g, "");
  if (s === "") return NaN;
  if (s.includes(",")) s = s.replace(/\./g, "").replace(",", "."); // 1.299,90 -> 1299.90
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, ""); // 1.299 -> 1299 (binlik ayracı)
  return Number(s);
}

export function normalizeIban(raw: string): string {
  return raw.replace(/\s/g, "").toUpperCase();
}

// Türkiye IBAN'ı: TR + 24 rakam, mod-97 sağlama toplamı doğru olmalı.
export function isValidTrIban(iban: string): boolean {
  if (!/^TR\d{24}$/.test(iban)) return false;
  const rearranged = iban.slice(4) + iban.slice(0, 4);
  const numeric = rearranged.replace(/[A-Z]/g, (ch) => String(ch.charCodeAt(0) - 55));
  let remainder = 0;
  for (const digit of numeric) remainder = (remainder * 10 + Number(digit)) % 97;
  return remainder === 1;
}

export function isHttpsUrl(value: string): boolean {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

// Komisyon oranı gibi 0-50 arası yüzde değerleri için.
export function isValidPercent(n: number): boolean {
  return Number.isFinite(n) && n >= 0 && n <= 50;
}
