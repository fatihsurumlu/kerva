// Şirket bilgileri: KVKK, mesafeli satış, iletişim gibi yasal sayfalarda görünür.
// Şirketini kurduktan sonra köşeli parantezli alanları gerçek bilgilerinle değiştir.
export const company = {
  brand: "Kerva",
  legalName: "[ŞİRKET ÜNVANI]",
  mersisNo: "[MERSİS NO]",
  taxOffice: "[VERGİ DAİRESİ]",
  taxNumber: "[VERGİ NO]",
  address: "[ŞİRKET ADRESİ]",
  email: "[DESTEK E-POSTA ADRESİ]",
  kepAddress: "[KEP ADRESİ]",
  phone: "[TELEFON]",
  etbisNo: "[ETBİS KAYIT NO]",
  // Yasal metinleri bir avukata onaylattıktan sonra true yap.
  // false iken yasal sayfaların başında "taslaktır" uyarısı görünür.
  legalReviewed: false,
};

export const LEGAL_UPDATED = "2 Aralık 2026";
