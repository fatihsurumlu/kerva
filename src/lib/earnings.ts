// Satıcı kazancı ve komisyon hesapları (kuruş cinsinden tam sayılarla).

type Num = { toString(): string } | number;

const toKurus = (v: Num) => Math.round(Number(v.toString()) * 100);

export function grossKurus(unitPrice: Num, quantity: number): number {
  return toKurus(unitPrice) * quantity;
}

// Satıcıya kalan tutar = satış tutarı - komisyon
export function netKurus(unitPrice: Num, quantity: number, commissionRate: Num): number {
  const gross = grossKurus(unitPrice, quantity);
  return Math.round(gross * (1 - Number(commissionRate.toString()) / 100));
}

export function commissionKurus(unitPrice: Num, quantity: number, commissionRate: Num): number {
  return grossKurus(unitPrice, quantity) - netKurus(unitPrice, quantity, commissionRate);
}
