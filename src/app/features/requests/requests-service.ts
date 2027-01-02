import { Injectable } from '@angular/core';
import { Paged } from '../../core/models/paged';
import { delay } from '../../shared/utils/delay';
import { normalizeArabic } from '../../shared/utils/text';
import {
  DeliveryInput,
  MyOffer,
  MyRequest,
  Offer,
  OfferInput,
  RequestDetail,
  RequestFilters,
  RequestInput,
  RequestItem,
  RequestStatus,
  RequestUpdate,
} from './request.model';
import { ReportInput } from '@core/models/ad.model';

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
const FREELANCERS = ['عدنان السوري', 'مها الحربي', 'خالد العتيبي', 'سارة القحطاني', 'يوسف الغامدي'];
const DESCRIPTION =
  'أبحث عن مشتغل لديه خبرة في المجال وقادر على التسليم في الوقت المحدد. التفاصيل الكاملة عند التواصل.';

// 37 طلب، الأحدث أولاً (id=1)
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

const formatSize = (bytes: number): string => `${Math.max(1, Math.round(bytes / 1024))} KB`;

const ownerIdOf = (r: RequestItem): number => (r.id % 2 === 1 ? 1 : 7);

/** بيحوّل طلب القائمة لتفاصيل كاملة (بيانات تجريبية) */
function buildDetail(r: RequestItem): RequestDetail {
  const mine = ownerIdOf(r) === 1;

  const offers: Offer[] = Array.from({ length: r.offersCount }, (_, k): Offer => {
    // على طلبات غيري أول عرض هو عرضي أنا (المستخدم 1)، والباقي لمشتغلين تانيين
    const freelancerId = !mine && k === 0 ? 1 : 2 + ((r.id + k) % 4);
    return {
      id: r.id * 100 + k + 1,
      freelancerId,
      freelancerName: FREELANCERS[freelancerId - 1],
      countryCode: 'sa',
      headline: 'مبرمج',
      rating: 4.2,
      reviews: 22,
      price: 800 + k * 200,
      durationDays: 7 + k * 3,
      message:
        'لدي خبرة واسعة في هذا النوع من المشاريع، ويمكنني البدء فوراً وتسليم العمل خلال المدة المحددة.',
      createdAt: new Date(Date.now() - (k + 1) * 90 * 60_000).toISOString(),
      status: 'pending',
    };
  });

  // بيانات تجريبية: 2 و3 قيد التنفيذ، و4 و5 مكتملة (أول عرض فيهم متقبّل)
  const status: RequestStatus =
    r.id === 2 || r.id === 3 ? 'in_progress' : r.id === 4 || r.id === 5 ? 'completed' : 'open';
  if (status !== 'open' && offers[0]) offers[0].status = 'accepted';

  return {
    ...r,
    status,
    country: 'السعودية',
    attachments: [
      { name: 'ملخص المشروع.xlsx', size: '120 KB', url: '#' },
      { name: 'التصميم المبدئي.png', size: '340 KB', url: '#' },
    ],
    owner: {
      id: ownerIdOf(r), // الطلبات الفردية صاحبها المستخدم رقم 1
      name: 'محمد صالح',
      countryCode: 'sa',
      headline: 'مبرمج',
      online: r.id % 3 === 0,
    },
    offers,
    deliveredAt:
      status === 'completed' ? new Date(Date.now() - 86_400_000).toISOString() : undefined,
  };
}

@Injectable({ providedIn: 'root' })
export class RequestsService {
  /** حالة الطلبات اللي اتفتحت أو اتعدّلت (بديل قاعدة البيانات) */
  private readonly details = new Map<number, RequestDetail>();
  private readonly deleted = new Set<number>();

  /** تفاصيل الطلب (بتتبني أول مرة وتتخزن). null لو محذوف أو مش موجود */
  private ensure(id: number): RequestDetail | null {
    if (this.deleted.has(id)) return null;

    let d = this.details.get(id);
    if (!d) {
      const base = MOCK.find((r) => r.id === id);
      if (!base) return null;
      d = buildDetail(base);
      this.details.set(id, d);
    }
    return d;
  }

  // ---------- القائمة العامة ----------

  async search(f: RequestFilters): Promise<Paged<RequestItem>> {
    await delay(400);

    const q = normalizeArabic(f.q);
    const city = normalizeArabic(f.city);

    const matched = MOCK.filter(
      (r) =>
        // العامة بتعرض المفتوحة بس (مش المتوقفة ولا قيد التنفيذ ولا المكتملة ولا المحذوفة)
        this.ensure(r.id)?.status === 'open' &&
        (!q || normalizeArabic(`${r.title} ${r.description} ${r.tags.join(' ')}`).includes(q)) &&
        (!f.skills.length || r.skillIds.some((id) => f.skills.includes(id))) &&
        (!city || normalizeArabic(r.city).includes(city)),
    );

    const start = (f.page - 1) * PAGE_SIZE;
    return {
      items: matched
        .slice(start, start + PAGE_SIZE)
        .map((r) => ({ ...r, offersCount: this.ensure(r.id)?.offers.length ?? r.offersCount })),
      total: matched.length,
      page: f.page,
      pageSize: PAGE_SIZE,
    };
  }

  // ---------- طلباتي ----------

  async mine(ownerId: number): Promise<MyRequest[]> {
    await delay(300);

    return MOCK.flatMap((r): MyRequest[] => {
      const d = this.ensure(r.id);
      if (!d || d.owner.id !== ownerId) return [];

      const accepted = d.offers.find((o) => o.status === 'accepted');
      return [
        {
          ...r,
          offersCount: d.offers.length,
          status: d.status,
          accepted: accepted ? { ...accepted } : null,
        },
      ];
    });
  }

  /** العروض اللي قدمتها أنا (على طلبات الناس) */
  async offersBy(freelancerId: number): Promise<MyOffer[]> {
    await delay(300);

    return MOCK.flatMap((r): MyOffer[] => {
      const d = this.ensure(r.id);
      const offer = d?.offers.find((o) => o.freelancerId === freelancerId);
      if (!d || !offer) return [];

      return [
        {
          offer: { ...offer },
          request: { ...r, offersCount: d.offers.length },
          requestStatus: d.status,
          delivered: !!d.deliveredAt,
        },
      ];
    });
  }

  /** تعديل عرضي: قبل القبول بس، وعلى طلب لسه مفتوح */
  updateOffer(requestId: number, offerId: number, o: OfferInput): Promise<void> {
    return this.mutate(requestId, 500, (d) => {
      const offer = d.offers.find((x) => x.id === offerId);
      if (!offer || offer.status !== 'pending' || d.status !== 'open')
        throw new Error('not_editable');

      offer.price = o.price;
      offer.durationDays = o.durationDays;
      offer.message = o.message;
    });
  }

  async report(_requestId: number, _report: ReportInput): Promise<void> {
    await delay(500); // مؤقت: API call
  }

  // ---------- التفاصيل ----------

  async getById(id: number): Promise<RequestDetail | null> {
    await delay(300);
    const d = this.ensure(id);
    return d ? structuredClone(d) : null; // نسخة جديدة كل مرة، عشان الـ Signal يلاحظ التغيير
  }

  async create(input: RequestInput, owner: { id: number; name: string }): Promise<number> {
    await delay(600);

    const id = Math.max(0, ...MOCK.map((r) => r.id)) + 1;
    const item: RequestItem = {
      id,
      title: input.title,
      description: input.details,
      tags: [],
      skillIds: [], // لسه مفيش اختيار تصنيف في التصميم
      city: '',
      offersCount: 0,
      budget: 0,
      createdAt: new Date().toISOString(),
    };
    MOCK.unshift(item);

    const detail = buildDetail(item);
    detail.owner = { ...detail.owner, id: owner.id, name: owner.name };
    detail.attachments = input.files.map((f) => ({
      name: f.name,
      size: formatSize(f.size),
      url: '#',
    }));
    this.details.set(id, detail);

    return id;
  }

  addOffer(id: number, o: OfferInput, author: { id: number; name: string }): Promise<void> {
    return this.mutate(id, 500, (d) => {
      if (d.offers.some((x) => x.freelancerId === author.id)) throw new Error('duplicate_offer');

      d.offers.unshift({
        id: Date.now(),
        freelancerId: author.id,
        freelancerName: author.name,
        countryCode: 'sa',
        headline: 'مشتغل',
        rating: 0,
        reviews: 0,
        ...o, // price و durationDays و message
        createdAt: new Date().toISOString(),
        status: 'pending',
      });
    });
  }

  setOfferStatus(id: number, offerId: number, status: 'accepted' | 'rejected'): Promise<void> {
    return this.mutate(id, 400, (d) => {
      const offer = d.offers.find((o) => o.id === offerId);
      // حماية: نقبل بس عرض معلّق على طلب لسه مفتوح (بتمنع القبول المزدوج)
      if (!offer || offer.status !== 'pending' || d.status !== 'open') return;

      offer.status = status;

      if (status === 'accepted') {
        // قبول عرض واحد = رفض باقي العروض المعلّقة وبدء التنفيذ
        d.offers.forEach((o) => {
          if (o.id !== offerId && o.status === 'pending') o.status = 'rejected';
        });
        d.status = 'in_progress';
      }
    });
  }

  setStatus(id: number, status: RequestStatus): Promise<void> {
    return this.mutate(id, 300, (d) => {
      d.status = status;
    });
  }

  async remove(id: number): Promise<void> {
    await delay(400);
    this.deleted.add(id);
  }

  async deliver(id: number, _input: DeliveryInput): Promise<void> {
    await delay(700);
    const d = this.ensure(id);
    if (!d) throw new Error('not_found');
    d.deliveredAt = new Date().toISOString();
  }

  /** نمط مشترك: استنى شوية (الشبكة)، وعدّل الطلب لو موجود */
  private async mutate(id: number, ms: number, fn: (d: RequestDetail) => void): Promise<void> {
    await delay(ms);
    const d = this.ensure(id);
    if (d) fn(d);
  }

  /** تعديل طلب: للمالك بس، وقبل بدء التنفيذ */
  async update(id: number, input: RequestUpdate, ownerId: number): Promise<void> {
    await delay(600); // مؤقت: API call

    const d = this.ensure(id);
    const base = MOCK.find((r) => r.id === id);
    if (!d || !base) throw new Error('not_found');
    if (d.owner.id !== ownerId) throw new Error('forbidden');
    if (d.status === 'in_progress' || d.status === 'completed') throw new Error('locked');

    // القائمة العامة بتقرا من MOCK، والتفاصيل من details، فبنعدّل الاتنين
    base.title = d.title = input.title;
    base.description = d.description = input.details;

    d.attachments = [
      ...d.attachments.filter((a) => input.keepAttachments.includes(a.name)),
      ...input.files.map((f) => ({ name: f.name, size: formatSize(f.size), url: '#' })),
    ];
  }
}
