import { Injectable } from '@angular/core';
import { SKILL_BY_ID } from '../../core/data/skills';
import { Paged } from '../../core/models/paged';
import { normalizeArabic } from '../../shared/utils/text';
import { Ad } from '../../core/models/ad.model';
import {
  FreelancerFilters,
  FreelancerItem,
  FreelancerProfile,
  HireRequest,
  Review,
} from './freelancer.model';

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
  p.skillIds.map((id) => SKILL_BY_ID.get(id)?.name ?? '').join(' ');
const delay = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

/** بيحوّل مشتغل من القائمة لملف شخصي كامل (بيانات تجريبية) */
function buildProfile(p: FreelancerItem): FreelancerProfile {
  const now = Date.now();
  return {
    ...p,
    bio: 'مهندس برمجيات بخبرة تزيد على 8 سنوات في بناء تطبيقات الويب والجوال. أحرص على كتابة كود نظيف وتسليم الأعمال في موعدها، وأعمل مع شركات وأفراد داخل المملكة وخارجها.',
    email: 'freelancer@example.com',
    phone: '+966 55 000 0000',
    lastSeenAt: new Date(now - 55 * 60_000).toISOString(),
    stats: { completedJobs: 76, responses: 200, clients: 80 },
    ratingBreakdown: [
      { label: 'جودة الشغل', value: 4.0 },
      { label: 'السعر مقابل الشغل', value: 5.0 },
      { label: 'التعامل مع صاحب الطلب', value: 3.0 }, // راجع نص التصنيف الثالث في XD
    ],
    comments: Array.from({ length: 5 }, (_, i): Review => ({
      id: i + 1,
      title: 'إنشاء موقع إلكتروني',
      rating: i % 2 === 0 ? 4.2 : 5,
      text: 'متعاون جداً وسريع في التواصل والتنفيذ، وأنصح بالتعامل معه. سنعمل معاً مرة أخرى بإذن الله.',
      createdAt: new Date(now - (i + 1) * 26 * 3_600_000).toISOString(),
    })),
    credentials: [
      { id: 1, title: 'جافا سكريبت', level: 5 },
      { id: 2, title: 'PHP برمجة', level: 3 },
      { id: 3, title: 'لغة الجافا', level: 4 },
    ],
    languages: [
      { id: 1, name: 'اللغة العربية', level: 5 },
      { id: 2, name: 'اللغة الإنجليزية', level: 4 },
    ],
    verifications: [
      { label: 'البريد الإلكتروني', verified: true },
      { label: 'وثيقة العمل الحر', verified: true },
    ],
    badges: [
      { label: 'خبير', icon: 'bi-award' },
      { label: 'ملتزم بالمواعيد', icon: 'bi-calendar-check' },
      { label: 'نشيط', icon: 'bi-lightning-charge' },
    ],
    externalSites: [
      { name: 'حراج', url: 'https://haraj.com.sa' },
      { name: 'مستقل', url: 'https://mostaql.com' },
      { name: 'خمسات', url: 'https://khamsat.com' },
    ],
    portfolio: Array.from({ length: 5 }, (_, i) => ({
      id: i + 1,
      url: `images/portfolio/p-${(i % 3) + 1}.jpg`,
      alt: `عمل سابق رقم ${i + 1}`,
    })),
    ads: Array.from({ length: 3 }, (_, i): Ad => ({
      id: p.id * 10 + i,
      title: 'متخصص تطبيقات الويب التقدمية',
      description: p.description,
      image: `images/ads/ad-${i + 1}.jpg`,
      price: 250 + i * 50,
      createdAt: new Date(now - (i + 1) * 3 * 3_600_000).toISOString(),
      city: p.city,
      skillIds: p.skillIds,
      freelancer: {
        name: p.name,
        countryCode: p.countryCode,
        rating: p.rating,
        reviews: p.reviews,
      },
    })),
  };
}

@Injectable({ providedIn: 'root' })
export class FreelancersService {
  async search(f: FreelancerFilters): Promise<Paged<FreelancerItem>> {
    await new Promise((resolve) => setTimeout(resolve, 400)); // نحاكي زمن الشبكة

    const q = normalizeArabic(f.q);
    const city = normalizeArabic(f.city);

    const matched = MOCK.filter(
      (p) =>
        (!q || normalizeArabic(`${p.name} ${p.headline} ${skillNames(p)}`).includes(q)) &&
        (!f.skills.length || p.skillIds.some((id) => f.skills.includes(id))) &&
        (!city || normalizeArabic(p.city).includes(city)) &&
        p.rating >= f.rating && // التقييم الأدنى (0 يعدّي الكل)
        (!f.online || p.online), // المتصلين فقط
    );

    const start = (f.page - 1) * PAGE_SIZE;
    return {
      items: matched.slice(start, start + PAGE_SIZE),
      total: matched.length,
      page: f.page,
      pageSize: PAGE_SIZE,
    };
  }
  async getById(id: number): Promise<FreelancerProfile | null> {
    await delay(300);
    const base = MOCK.find((p) => p.id === id);
    return base ? buildProfile(base) : null;
  }

  /** "شغلني": بيوصّل طلب العميل للمشتغل. مؤقت لحد ما الرسائل والـ API يجهزوا */
  async contact(_id: number, _request: HireRequest): Promise<void> {
    await delay(600);
  }
}
