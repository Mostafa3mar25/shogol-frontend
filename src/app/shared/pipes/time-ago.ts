import { Pipe, PipeTransform } from '@angular/core';

// [مفرد، مثنى، من 3 لـ 10 (جمع)، من 11 فما فوق (مفرد منصوب)]
type Forms = readonly [string, string, string, string];

// مرتبة من الأكبر للأصغر، عشان نختار أكبر وحدة تناسب الفرق
const UNITS: { seconds: number; forms: Forms }[] = [
  { seconds: 365 * 86400, forms: ['سنة', 'سنتين', 'سنوات', 'سنة'] },
  { seconds: 30 * 86400, forms: ['شهر', 'شهرين', 'أشهر', 'شهر'] },
  { seconds: 86400, forms: ['يوم', 'يومين', 'أيام', 'يوم'] },
  { seconds: 3600, forms: ['ساعة', 'ساعتين', 'ساعات', 'ساعة'] },
  { seconds: 60, forms: ['دقيقة', 'دقيقتين', 'دقائق', 'دقيقة'] },
];

@Pipe({ name: 'timeAgo' })
export class TimeAgo implements PipeTransform {
  transform(value: string | number | Date | null | undefined): string {
    if (value == null) return '';

    const diff = Math.floor((Date.now() - new Date(value).getTime()) / 1000);
    if (Number.isNaN(diff)) return '';
    if (diff < 60) return 'الآن';

    for (const u of UNITS) {
      const n = Math.floor(diff / u.seconds);
      if (n < 1) continue; // الوحدة دي أكبر من الفرق، جرّب الأصغر
      if (n === 1) return `قبل ${u.forms[0]}`; // قبل ساعة
      if (n === 2) return `قبل ${u.forms[1]}`; // قبل ساعتين
      return `قبل ${n} ${n <= 10 ? u.forms[2] : u.forms[3]}`; // قبل 5 ساعات / قبل 30 دقيقة
    }
    return 'الآن';
  }
}
    