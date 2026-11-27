import { Injectable } from '@angular/core';
import { SKILL_BY_ID } from '../../core/data/skills';
import { Paged } from '../../core/models/paged';
import { normalizeArabic } from '../../shared/utils/text';
import { FreelancerFilters, FreelancerItem } from './freelancer.model';

const PAGE_SIZE = 10;

const PEOPLE = [
  { name: 'عدنان السوري', headline: 'مبرمج', skillIds: ['web-dev', 'web-design'] },
  { name: 'مها الحربي', headline: 'مصممة هوية بصرية', skillIds: ['logo', 'branding'] },
  { name: 'خالد العتيبي', headline: 'مونتير فيديو', skillIds: ['montage', 'motion'] },
  { name: 'سارة القحطاني', headline: 'مترجمة محترفة', skillIds: ['ar-en', 'en-ar'] },
  { name: 'يوسف الغامدي', headline: 'خبير تسويق رقمي', skillIds: ['seo', 'paid-ads'] },
];
const CITIES = ['الرياض', 'جدة', 'الدمام', 'مكة المكرمة', 'المدينة المنورة'];
const DESCRIPTION =
  'أعمل مع شركات متعددة ولدي خبرة واسعة في هذا المجال، وأحرص على جودة التسليم والالتزام بالمواعيد.';

// 26 مشتغل عشان نجرّب الترقيم (3 صفحات)، والأرقام متنوعة عشان نجرّب الفلاتر
const MOCK: FreelancerItem[] = Array.from({ length: 26 }, (_, i) => {
  const p = PEOPLE[i % PEOPLE.length];
  return {
    id: i + 1,
    name: p.name,
    countryCode: 'sa',
    headline: p.headline,
    description: DESCRIPTION,
    skillIds: p.skillIds,
    rating: Math.round((3 + (i % 5) * 0.4) * 10) / 10, // 3.0 / 3.4 / 3.8 / 4.2 / 4.6
    reviews: 8 + i * 3,
    online: i % 3 === 0,
    completion: 55 + ((i * 7) % 45),
    country: 'السعودية',
    city: CITIES[i % CITIES.length],
  };
});

const skillNames = (p: FreelancerItem): string =>
  p.skillIds.map(id => SKILL_BY_ID.get(id)?.name ?? '').join(' ');

@Injectable({ providedIn: 'root' })
export class FreelancersService {
  async search(f: FreelancerFilters): Promise<Paged<FreelancerItem>> {
    await new Promise(resolve => setTimeout(resolve, 400)); // نحاكي زمن الشبكة

    const q = normalizeArabic(f.q);
    const city = normalizeArabic(f.city);

    const matched = MOCK.filter(
      p =>
        (!q || normalizeArabic(`${p.name} ${p.headline} ${skillNames(p)}`).includes(q)) &&
        (!f.skills.length || p.skillIds.some(id => f.skills.includes(id))) &&
        (!city || normalizeArabic(p.city).includes(city)) &&
        p.rating >= f.rating &&         // التقييم الأدنى (0 يعدّي الكل)
        (!f.online || p.online),        // المتصلين فقط
    );

    const start = (f.page - 1) * PAGE_SIZE;
    return {
      items: matched.slice(start, start + PAGE_SIZE),
      total: matched.length,
      page: f.page,
      pageSize: PAGE_SIZE,
    };
  }
}