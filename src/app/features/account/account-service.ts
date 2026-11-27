import { Injectable, inject, resource } from '@angular/core';
import { AuthService, User } from '../../core/auth/auth-service';
import { delay } from '../../shared/utils/delay';
import { FreelancersService } from '../freelancers/freelancers-service';
import { AccountProfile } from './account.model';

@Injectable({ providedIn: 'root' })
export class AccountService {
  private readonly auth = inject(AuthService);
  private readonly freelancers = inject(FreelancersService);

  /** ملف المستخدم الحالي: بيتجلب أول ما يسجّل دخول، ويتصفّر لما يخرج */
  readonly me = resource({
    params: () => this.auth.user() ?? undefined,
    loader: ({ params }) => this.fetchMe(params),
  });

  private avatarUrl?: string;

  private async fetchMe(user: User): Promise<AccountProfile> {
    // مؤقت: لو المستخدم مالوش ملف في البيانات الوهمية (مثلاً حساب جديد) بنستخدم ملف رقم 1 كقالب
    const base = (await this.freelancers.getById(user.id)) ?? (await this.freelancers.getById(1));
    if (!base) throw new Error('profile_not_found');

    return { ...base, id: user.id, name: user.name, gender: 'male', available: false, pendingOffers: 3 };
  }

  async setAvailable(value: boolean): Promise<void> {
    const previous = this.me.value()?.available ?? false;

    // 1) تفاؤلي: الشاشة تتحدث فوراً
    this.me.update(m => (m ? { ...m, available: value } : m));

    try {
      await delay(400); // 2) مؤقت: API call
    } catch (e) {
      // 3) فشل: نرجّع القيمة القديمة ونبلّغ اللي نادى الدالة
      this.me.update(m => (m ? { ...m, available: previous } : m));
      throw e;
    }
  }

  /** مؤقت: معاينة محلية بس. الرفع الحقيقي (FormData) مع الـ API */
  setAvatar(file: File): void {
    if (this.avatarUrl) URL.revokeObjectURL(this.avatarUrl); // نحرّر الذاكرة من الصورة السابقة
    this.avatarUrl = URL.createObjectURL(file);
    this.me.update(m => (m ? { ...m, avatar: this.avatarUrl } : m));
  }
}