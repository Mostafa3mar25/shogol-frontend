const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';

/** يحوّل الأرقام العربية (٠-٩) لأرقام لاتينية (0-9) */
export const toLatinDigits = (s: string): string =>
  s.replace(/[٠-٩]/g, (d) => String(ARABIC_DIGITS.indexOf(d)));
