import { ValidatorFn } from '@angular/forms';

/** بيضيف https:// لو الرابط من غير بروتوكول (المستخدم بيكتب "mostaql.com/ahmed") */
export function normalizeUrl(value: string): string {
  const v = value.trim();
  return /^https?:\/\//i.test(v) ? v : `https://${v}`;
}

/**
 * رابط http(s) صالح (أو فاضي). أي بروتوكول تاني (javascript: و data:...) بيتحول لرابط
 * مش صالح لأن new URL بترفضه بعد إضافة https:// قدامه
 */
export const httpUrl: ValidatorFn = (control) => {
  const v = String(control.value ?? '').trim();
  if (!v) return null;

  try {
    const url = new URL(normalizeUrl(v));
    return url.hostname.includes('.') ? null : { url: true };
  } catch {
    return { url: true };
  }
};
