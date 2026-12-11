import { Injectable, inject, resource } from '@angular/core';
import { AuthService } from '../../core/auth/auth-service';
import { COUNTRIES } from '../../core/data/locations';
import { delay } from '../../shared/utils/delay';
import { FreelancersService } from '../freelancers/freelancers-service';
import { AccountProfile, ProfileUpdate } from './account.model';

@Injectable({ providedIn: 'root' })
export class AccountService {
  private readonly auth = inject(AuthService);
  private readonly freelancers = inject(FreelancersService);

  /** التعديلات المحفوظة (بديل قاعدة البيانات)، بتتطبق فوق البيانات الأساسية في كل جلب */
  private overrides: Partial<AccountProfile> = {};

  /** params = رقم المستخدم (رقم مش كائن)، فتغيير اسمه ما بيعيدش الجلب */
  readonly me = resource({
    params: () => this.auth.user()?.id,
    loader: ({ params }) => this.fetchMe(params),
  });

  private avatarUrl?: string;

  private async fetchMe(id: number): Promise<AccountProfile> {
    // مؤقت: لو المستخدم مالوش ملف في البيانات الوهمية بنستخدم ملف رقم 1 كقالب
    const base = (await this.freelancers.getById(id)) ?? (await this.freelancers.getById(1));
    if (!base) throw new Error('profile_not_found');

    return {
      ...base,
      id,
      name: this.auth.user()?.name ?? base.name,
      nameEn: 'Adnan Al-Souri',
      gender: 'male',
      nationality: 'sa',
      entity: 'individual',
      nationalIdLast4: '5678',
      region: '',
      available: false,
      pendingOffers: 3,
      ...this.overrides,
    };
  }

  async setAvailable(value: boolean): Promise<void> {
    const previous = this.me.value()?.available ?? false;

    // 1) تفاؤلي: الشاشة تتحدث فوراً
    this.me.update((m) => (m ? { ...m, available: value } : m));

    try {
      await delay(400); // 2) مؤقت: API call
    } catch (e) {
      // 3) فشل: نرجّع القيمة القديمة ونبلّغ اللي نادى الدالة
      this.me.update((m) => (m ? { ...m, available: previous } : m));
      throw e;
    }
  }

  /** مؤقت: معاينة محلية بس. الرفع الحقيقي (FormData) مع الـ API */
  setAvatar(file: File): void {
    if (this.avatarUrl) URL.revokeObjectURL(this.avatarUrl); // نحرّر الذاكرة من الصورة السابقة
    this.avatarUrl = URL.createObjectURL(file);
    this.me.update((m) => (m ? { ...m, avatar: this.avatarUrl } : m));
  }

  async updateProfile(u: ProfileUpdate): Promise<void> {
    await delay(700); // مؤقت: API call
    const current = this.me.value();
    if (!current) throw new Error('no_profile');

    const country = COUNTRIES.find((c) => c.code === u.countryCode);
    const next: Partial<AccountProfile> = {
      name: u.name,
      nameEn: u.nameEn,
      email: u.email,
      headline: u.headline,
      gender: u.gender,
      nationality: u.nationality,
      entity: u.entity,
      // الرقم الكامل ما بنخزنه: آخر 4 بس للعرض المقنّع
      nationalIdLast4: u.nationalId ? u.nationalId.slice(-4) : current.nationalIdLast4,
      bio: u.bio,
      countryCode: u.countryCode,
      country: country?.name ?? current.country,
      city: u.city,
      region: u.region,
      skillIds: u.skillIds,
      credentials: u.credentials.map((c, i) => ({ id: i + 1, ...c })),
      languages: u.languages.map((l, i) => ({ id: i + 1, ...l })),
      externalSites: u.externalSites,
      portfolio: [
        ...current.portfolio.filter((p) => u.keepPortfolio.includes(p.id)),
        // مؤقت: معاينة محلية للصور الجديدة
        ...u.newPortfolio.map((f, i) => ({
          id: Date.now() + i,
          url: URL.createObjectURL(f),
          alt: f.name,
        })),
      ],
    };

    this.overrides = { ...this.overrides, ...next };
    this.me.update((m) => (m ? { ...m, ...next } : m));

    // الـ Navbar بيقرا الاسم من AuthService
    const user = this.auth.user();
    if (user) this.auth.signIn({ ...user, name: u.name });
  }
}
