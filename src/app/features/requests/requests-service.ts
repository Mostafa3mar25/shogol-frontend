import { Injectable } from '@angular/core';
import { Paged } from '../../core/models/paged';
import { normalizeArabic } from '../../shared/utils/text';
import { RequestFilters, RequestItem } from './request.model';

const PAGE_SIZE = 10;

const SAMPLES = [
  {
    title: 'احتاج الى مطور مكدس كامل للعمل معي في بعض المشاريع',
    skillIds: ['web-dev'],
    tags: ['تصميم مواقع', 'جافا سكريبت'],
  },
  {
    title: 'مطلوب مصمم شعار وهوية بصرية لمشروع ناشئ',
    skillIds: ['logo', 'branding'],
    tags: ['شعارات', 'هوية بصرية'],
  },
  { title: 'أحتاج تطبيق جوال لحجز المواعيد', skillIds: ['mobile-apps'], tags: ['تطبيقات جوال'] },
  { title: 'ترجمة مستندات قانونية من العربية للإنجليزية', skillIds: ['ar-en'], tags: ['ترجمة'] },
  {
    title: 'مونتاج فيديوهات قصيرة للسوشيال ميديا',
    skillIds: ['montage'],
    tags: ['مونتاج', 'فيديو'],
  },
  { title: 'تحسين ظهور موقعي في محركات البحث', skillIds: ['seo'], tags: ['SEO', 'تسويق'] },
];

const CITIES = ['الرياض', 'جدة', 'الدمام', 'مكة المكرمة', 'المدينة المنورة'];
const DESCRIPTION =
  'أبحث عن مشتغل لديه خبرة في المجال وقادر على التسليم في الوقت المحدد. التفاصيل الكاملة عند التواصل.';

// 37 طلب بدل 10 عشان نجرّب الترقيم فعلاً (4 صفحات). الأحدث أولاً (id=1)
const MOCK: RequestItem[] = Array.from({ length: 37 }, (_, i) => {
  const s = SAMPLES[i % SAMPLES.length];
  return {
    id: i + 1,
    title: s.title,
    description: DESCRIPTION,
    tags: s.tags,
    skillIds: s.skillIds,
    city: CITIES[i % CITIES.length],
    offersCount: i % 5,
    budget: 250 + (i % 6) * 50,
    createdAt: new Date(Date.now() - (i + 1) * 37 * 60_000).toISOString(),
  };
});

@Injectable({ providedIn: 'root' })
export class RequestsService {
  async search(f: RequestFilters): Promise<Paged<RequestItem>> {
    await new Promise((resolve) => setTimeout(resolve, 400)); // نحاكي زمن الشبكة

    const q = normalizeArabic(f.q);
    const city = normalizeArabic(f.city);

    // كل شرط بيتجاهل نفسه لو الفلتر فاضي (!q يعني: مفيش بحث، فعدّي)
    const matched = MOCK.filter(
      (r) =>
        (!q || normalizeArabic(`${r.title} ${r.description} ${r.tags.join(' ')}`).includes(q)) &&
        (!f.skills.length || r.skillIds.some((id) => f.skills.includes(id))) &&
        (!city || normalizeArabic(r.city).includes(city)),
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
