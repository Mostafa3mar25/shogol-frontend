import { Injectable, signal } from '@angular/core';
import { delay } from '../../shared/utils/delay';
import { ListFilters } from '../../shared/utils/list-filters';
import { normalizeArabic } from '../../shared/utils/text';
import {
  Ad,
  AdComment,
  AdDetail,
  AdInput,
  AdOrder,
  AdStatus,
  MyAd,
  ReportInput,
  AdUpdate,
} from '../models/ad.model';
import { Paged } from '../models/paged';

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

const ago = (minutes: number): string => new Date(Date.now() - minutes * 60_000).toISOString();

// 23 إعلان، الأحدث أولاً. ownerId بيطابق رقم المشتغل (1 = المستخدم التجريبي)
const MOCK_ADS: Ad[] = Array.from({ length: 23 }, (_, i) => {
  const s = SAMPLES[i % SAMPLES.length];
  return {
    id: i + 1,
    title: s.title,
    description: DESCRIPTION,
    image: `images/ads/ad-${(i % 4) + 1}.jpg`,
    price: 250 + (i % 5) * 50,
    createdAt: ago((i + 1) * 53),
    city: CITIES[i % CITIES.length],
    skillIds: s.skillIds,
    ownerId: (i % NAMES.length) + 1,
    freelancer: {
      name: NAMES[i % NAMES.length],
      countryCode: 'sa',
      rating: Math.round((3 + (i % 5) * 0.4) * 10) / 10,
      reviews: 5 + i,
    },
  };
});

const CLIENT = { name: 'محمد صالح', countryCode: 'sa', headline: 'مبرمج', online: true };

// طلبات جاية من إعلانات (بيانات تجريبية). الإعلانات 1 و5 و9 بتاعتك
const ORDERS: AdOrder[] = [
  {
    id: 1,
    ad: MOCK_ADS[0],
    client: CLIENT,
    price: 1000,
    durationDays: 10,
    status: 'in_progress',
    delivered: false,
    note: 'أحتاج موقع تعريفي لشركتي بخمس صفحات.',
  },
  {
    id: 2,
    ad: MOCK_ADS[4],
    client: { ...CLIENT, online: false },
    price: 1500,
    durationDays: 14,
    status: 'in_progress',
    delivered: false,
    note: 'مطلوب تحسين ظهور الموقع في محركات البحث.',
  },
  {
    id: 3,
    ad: MOCK_ADS[8],
    client: CLIENT,
    price: 800,
    durationDays: 7,
    status: 'completed',
    delivered: true,
    note: 'تصميم هوية بصرية كاملة.',
  },
];

/** بيحوّل إعلان القائمة لتفاصيل كاملة (بيانات تجريبية). all = الإعلانات الظاهرة للعامة */
function buildDetail(ad: Ad, all: Ad[]): AdDetail {
  const idx = all.findIndex((a) => a.id === ad.id);

  const comments: AdComment[] = [
    {
      id: 1,
      authorName: 'محمد صالح',
      headline: 'مبرمج',
      rating: 4.2,
      reviews: 22,
      createdAt: ago(40),
      text: 'هل تقدم هذه الخدمة بالتسليم خلال أسبوع؟ وهل تشمل لوحة التحكم؟',
      replies: [
        {
          id: 11,
          authorName: ad.freelancer.name,
          headline: 'مبرمج',
          byOwner: true,
          createdAt: ago(25),
          text: 'نعم، التسليم خلال أسبوع ويشمل لوحة التحكم كاملة.',
        },
        {
          id: 12,
          authorName: 'محمد صالح',
          headline: 'مبرمج',
          byOwner: false,
          createdAt: ago(10),
          text: 'ممتاز، سأتواصل معك للتفاصيل.',
        },
      ],
    },
    {
      id: 2,
      authorName: 'سارة القحطاني',
      headline: 'مترجمة',
      rating: 0,
      reviews: 0,
      createdAt: ago(300),
      text: 'هل يمكن الاطلاع على أعمال سابقة مشابهة؟',
      replies: [],
    },
  ];

  return {
    ...ad,
    status: 'active',
    country: 'السعودية',
    images: [1, 2, 3].map((n) => `images/ads/ad-${n}.jpg`),
    owner: {
      id: ad.ownerId ?? 0,
      name: ad.freelancer.name,
      countryCode: ad.freelancer.countryCode,
      headline: 'مبرمج',
      online: ad.id % 3 === 0,
      rating: ad.freelancer.rating,
      reviews: ad.freelancer.reviews,
      completion: 80,
      phone: '+966 55 000 0000',
    },
    comments,
    similar: all
      .filter((a) => a.id !== ad.id && a.skillIds.some((s) => ad.skillIds.includes(s)))
      .slice(0, 4),
    nextId: idx >= 0 ? (all[idx + 1]?.id ?? null) : null,
  };
}

@Injectable({ providedIn: 'root' })
export class AdsService {
  /** حالة الإعلانات اللي اتفتحت أو اتعدّلت (بديل قاعدة البيانات) */
  private readonly details = new Map<number, AdDetail>();
  private readonly deleted = new Set<number>();

  /** أهم الخدمات في الـ Home */
  readonly featured = signal<Ad[]>(MOCK_ADS.slice(0, 4)).asReadonly();

  /** المفضلة. بنبدّل الـ Set بنسخة جديدة في كل تعديل عشان الـ signal يبلّغ */
  readonly favorites = signal<ReadonlySet<number>>(new Set());

  /** الإعلانات الظاهرة للعامة: مش محذوفة ومش متوقفة */
  private visible(): Ad[] {
    return MOCK_ADS.filter(
      (a) => !this.deleted.has(a.id) && this.details.get(a.id)?.status !== 'stopped',
    );
  }

  // ---------- القائمة ----------

  async search(f: ListFilters): Promise<Paged<Ad>> {
    await delay(400);

    const q = normalizeArabic(f.q);
    const city = normalizeArabic(f.city);

    const matched = this.visible().filter(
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

  async create(input: AdInput, author: { id: number; name: string }): Promise<number> {
    await delay(600);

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
      ownerId: author.id,
      freelancer: { name: author.name, countryCode: 'sa', rating: 0, reviews: 0 },
    });
    return id;
  }

  // ---------- التفاصيل ----------

  /** تفاصيل الإعلان (بتتبني أول مرة وتتخزن). null لو محذوف أو مش موجود */
  private ensure(id: number): AdDetail | null {
    if (this.deleted.has(id)) return null;

    let d = this.details.get(id);
    if (!d) {
      const base = MOCK_ADS.find((a) => a.id === id);
      if (!base) return null;
      d = buildDetail(base, this.visible());
      this.details.set(id, d);
    }
    return d;
  }

  async getById(id: number): Promise<AdDetail | null> {
    await delay(300);
    const d = this.ensure(id);
    return d ? structuredClone(d) : null; // نسخة جديدة كل مرة
  }

  private async mutate(id: number, ms: number, fn: (d: AdDetail) => void): Promise<void> {
    await delay(ms);
    const d = this.ensure(id);
    if (d) fn(d);
  }

  setStatus(id: number, status: AdStatus): Promise<void> {
    return this.mutate(id, 300, (d) => {
      d.status = status;
    });
  }

  async remove(id: number): Promise<void> {
    await delay(400);
    this.deleted.add(id);
  }

  addComment(id: number, text: string, author: { name: string }): Promise<void> {
    return this.mutate(id, 500, (d) => {
      d.comments.unshift({
        id: Date.now(),
        authorName: author.name,
        headline: 'مستخدم',
        rating: 0,
        reviews: 0,
        text,
        createdAt: new Date().toISOString(),
        replies: [],
      });
    });
  }

  addReply(
    id: number,
    commentId: number,
    text: string,
    author: { name: string },
    byOwner: boolean,
  ): Promise<void> {
    return this.mutate(id, 400, (d) => {
      d.comments
        .find((c) => c.id === commentId)
        ?.replies.push({
          id: Date.now(),
          authorName: author.name,
          headline: byOwner ? 'صاحب الإعلان' : 'مستخدم',
          text,
          createdAt: new Date().toISOString(),
          byOwner,
        });
    });
  }

  async report(_id: number, _report: ReportInput): Promise<void> {
    await delay(500); // مؤقت: API call
  }

  toggleFavorite(id: number): void {
    this.favorites.update((set) => {
      const next = new Set(set);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  /** إعلاناتي (بما فيها المتوقفة) */
  async mine(ownerId: number): Promise<MyAd[]> {
    await delay(300);
    return MOCK_ADS.filter((a) => a.ownerId === ownerId && !this.deleted.has(a.id)).map((a) => ({
      ...a,
      status: this.details.get(a.id)?.status ?? 'active',
    }));
  }

  /** الطلبات الجاية من إعلاناتي */
  async orders(ownerId: number): Promise<AdOrder[]> {
    await delay(300);
    return ORDERS.filter((o) => o.ad.ownerId === ownerId && !this.deleted.has(o.ad.id)).map((o) =>
      structuredClone(o),
    );
  }

  async deliverOrder(id: number, _input: { details: string; files: File[] }): Promise<void> {
    await delay(700);
    const o = ORDERS.find((x) => x.id === id);
    if (!o) throw new Error('not_found');
    o.delivered = true;
  }
  /** تعديل إعلان: للمالك بس (في أي حالة: نشط أو متوقف) */
  async update(id: number, input: AdUpdate, ownerId: number): Promise<void> {
    await delay(600); // مؤقت: API call

    const d = this.ensure(id);
    const base = MOCK_ADS.find((a) => a.id === id);
    if (!d || !base) throw new Error('not_found');
    if (d.owner.id !== ownerId) throw new Error('forbidden');

    base.title = d.title = input.title;
    base.description = d.description = input.details;
    base.price = d.price = input.price ?? 0;

    d.images = [
      ...d.images.filter((url) => input.keepImages.includes(url)),
      // مؤقت: معاينة محلية للصور الجديدة (الرفع الحقيقي بـ FormData مع الـ API)
      ...input.images.map((f) => URL.createObjectURL(f)),
    ];
  } 
}
