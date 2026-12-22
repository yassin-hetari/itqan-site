/**
 * Canonical phone & WhatsApp URL builders.
 * Defaults strictly to +967779247441 / 967779247441 (editable in /admin/settings).
 * Saudi local customer numbers starting with 05 (or 5XXXXXXXX) convert automatically
 * to 9665XXXXXXXX while preserving international numbers (e.g. 967..., 966...).
 */

export const DEFAULT_PHONE = "+967779247441";
export const DEFAULT_WHATSAPP = "967779247441";

export function sanitizeDialDigits(raw: string): string {
  const cleaned = raw.replace(/[^\d+]/g, "");
  if (cleaned.startsWith("00")) {
    return `+${cleaned.slice(2)}`;
  }
  if (/^05\d{8}$/.test(cleaned)) {
    return `+966${cleaned.slice(1)}`;
  }
  if (/^5\d{8}$/.test(cleaned)) {
    return `+966${cleaned}`;
  }
  return cleaned;
}

export function sanitizeWhatsAppNumber(raw: string): string {
  let digits = raw.replace(/\D/g, "");
  if (digits.startsWith("00")) {
    digits = digits.slice(2);
  } else if (/^05\d{8}$/.test(digits)) {
    // Saudi mobile format: 05XXXXXXXX -> 9665XXXXXXXX
    digits = `966${digits.slice(1)}`;
  } else if (/^5\d{8}$/.test(digits)) {
    // Saudi mobile entered without leading 0: 5XXXXXXXX -> 9665XXXXXXXX
    digits = `966${digits}`;
  }
  return digits;
}

export function getTelHref(phone: string): string {
  const normalized = sanitizeDialDigits(phone);
  return `tel:${normalized || DEFAULT_PHONE}`;
}

export function getWhatsAppHref(
  whatsappNumber: string,
  message?: string
): string {
  const digits = sanitizeWhatsAppNumber(whatsappNumber);
  const base = `https://wa.me/${digits || DEFAULT_WHATSAPP}`;
  if (!message || !message.trim()) {
    return base;
  }
  return `${base}?text=${encodeURIComponent(message.trim())}`;
}

export function buildServiceWhatsAppMessage(
  serviceTitle: string,
  businessName?: string
): string {
  const target = businessName ? ` (${businessName})` : "";
  return `السلام عليكم ورحمة الله${target}، حاب أستفسر وأطلب عرض سعر لخدمة: ${serviceTitle}`;
}

export function buildCustomerReplyMessage(params: {
  customerName: string;
  serviceTitle: string;
  businessName: string;
}): string {
  return `السلام عليكم أخوي/أختي ${params.customerName}، نتواصل معك من ${params.businessName} بخصوص طلبك لخدمة (${params.serviceTitle}). يسعدنا ننسق معك موعد المعاينة المجانية ونوضح لك السعر والمدة.`;
}

export function buildQuoteConfirmWhatsAppMessage(params: {
  referenceCode: string;
  name: string;
  phone: string;
  serviceTitle: string;
  city: string;
  areaOrDetails?: string;
}): string {
  const lines = [
    `السلام عليكم ورحمة الله، أرسلت طلب معاينة جديد برقم: ${params.referenceCode}`,
    `الاسم: ${params.name}`,
    `رقم الجوال: ${params.phone}`,
    `الخدمة المطلوبة: ${params.serviceTitle}`,
    `الحي / المنطقة: ${params.city}`,
  ];
  if (params.areaOrDetails && params.areaOrDetails.trim()) {
    lines.push(`التفاصيل: ${params.areaOrDetails.trim()}`);
  }
  lines.push("أرجو التأكيد والتواصل في أقرب وقت، يعطيكم العافية.");
  return lines.join("\n");
}
