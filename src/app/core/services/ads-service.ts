import { Injectable, signal } from '@angular/core';
import { ListFilters } from '../../shared/utils/list-filters';
import { normalizeArabic } from '../../shared/utils/text';
import { Ad, AdInput } from '../models/ad.model';
import { Paged } from '../models/paged';
import { delay } from '@shared/utils/delay';

const PAGE_SIZE = 10;

const SAMPLES = [
  { title: 'متخصص تطبيقات الويب التقدمية', skillIds: ['web-dev'] },
  { title: 'مصمم هوية بصرية وشعارات احترافية', skillIds: ['logo', 'branding'] },
  { title: 'مونتاج وموشن جرافيك للإعلانات', skillIds: ['montage', 'motion'] },
  { title: 'مترجم محترف من العربية للإنجليزية', skillIds: ['ar-en'] },
  { title: 'خبير تحسين محركات البحث SEO', skillIds: ['seo'] },
];
const NAMES = ['عدنان السوري', 'مها الحربي', 'خالد العتيبي', 'سارة القحطاني'];
const CITIES = ['الرياض', 'جدة', 'الدمام', 'مكة المكرمة', 'المدينة المنورة'];
const DESCRIPTION =
  'مصمم محترف أعمل مع شركات متعددة ولدي خبرة واسعة في هذا المجال، وأحرص على التسليم في الوقت المحدد.';

// 23 إعلان عشان نجرّب الترقيم (3 صفحات). الأحدث أولاً
const MOCK_ADS: Ad[] = Array.from({ length: 23 }, (_, i) => {
  const s = SAMPLES[i % SAMPLES.length];
  return {
    id: i + 1,
    title: s.title,
    description: DESCRIPTION,
    image: `images/ads/ad-${(i % 4) + 1}.jpg`,
    price: 250 + (i % 5) * 50,
    createdAt: new Date(Date.now() - (i + 1) * 53 * 60_000).toISOString(),
    city: CITIES[i % CITIES.length],
    skillIds: s.skillIds,
    freelancer: {
      name: NAMES[i % NAMES.length],
      countryCode: 'sa',
      rating: Math.round((3 + (i % 5) * 0.4) * 10) / 10,
      reviews: 5 + i,
    },
  };
});

@Injectable({ providedIn: 'root' })
export class AdsService {
  /** أهم الخدمات في الـ Home */
  readonly featured = signal<Ad[]>(MOCK_ADS.slice(0, 4)).asReadonly();

  async search(f: ListFilters): Promise<Paged<Ad>> {
    await new Promise((resolve) => setTimeout(resolve, 400)); // نحاكي زمن الشبكة

    const q = normalizeArabic(f.q);
    const city = normalizeArabic(f.city);

    const matched = MOCK_ADS.filter(
      (a) =>
        (!q || normalizeArabic(`${a.title} ${a.description} ${a.freelancer.name}`).includes(q)) &&
        (!f.skills.length || a.skillIds.some((id) => f.skills.includes(id))) &&
        (!city || normalizeArabic(a.city).includes(city)),
    );

    const start = (f.page - 1) * PAGE_SIZE;
    return {
      items: matched.slice(start, start + PAGE_SIZE),
      total: matched.length,
      page: f.page,
      pageSize: PAGE_SIZE,
    };
  }

  async create(input: AdInput, author: { name: string }): Promise<number> {
    await delay(600); // delay: استوردها من '../../shared/utils/delay'

    const id = Math.max(0, ...MOCK_ADS.map((a) => a.id)) + 1;
    MOCK_ADS.unshift({
      id,
      title: input.title,
      description: input.details,
      image: '',
      price: input.price ?? 0,
      createdAt: new Date().toISOString(),
      city: '',
      skillIds: [],
      freelancer: { name: author.name, countryCode: 'sa', rating: 0, reviews: 0 },
    });
    return id;
  }
}
