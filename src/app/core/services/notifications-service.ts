import { Injectable, computed, inject, resource } from '@angular/core';
import { delay } from '../../shared/utils/delay';
import { AuthService } from '../auth/auth-service';
import { AppNotification } from '../models/notification.model';

const ago = (minutes: number): string => new Date(Date.now() - minutes * 60_000).toISOString();

const MOCK: AppNotification[] = [
  {
    id: 1,
    type: 'ad_comment',
    read: false,
    createdAt: ago(12),
    title: 'قام محمد صالح بتعليق على اعلانك',
    subtitle: 'متخصصو تطبيقات الويب التقدمية',
    link: ['/ads', '1'],
    linkLabel: 'تفاصيل الاعلان',
  },
  {
    id: 2,
    type: 'offer_accepted',
    read: false,
    createdAt: ago(95),
    title: 'تم قبول عرضك على طلب محمد صالح',
    offer: { price: 1000, days: 10 },
    link: ['/requests', '3'],
    linkLabel: 'تفاصيل الطلب',
  },
  {
    id: 3,
    type: 'offer_received',
    read: true,
    createdAt: ago(26 * 60),
    title: 'قام عدنان السوري بتقدم عرض على طلبك',
    offer: { price: 1000, days: 10 },
    link: ['/requests', '5'],
    linkLabel: 'تفاصيل الطلب',
  },
];

@Injectable({ providedIn: 'root' })
export class NotificationsService {
  private readonly auth = inject(AuthService);

  /** params = id المستخدم. لما يتغير أو يتشال (تسجيل خروج) الـ resource بيتصفّر لوحده */
  readonly list = resource({
    params: () => this.auth.user()?.id,
    loader: async () => {
      await delay(300);
      return MOCK.map((n) => ({ ...n })); // نسخ جديدة عشان التعديل المحلي ما يبوّظش الـ Mock
    },
  });

  readonly unread = computed(() => (this.list.value() ?? []).filter((n) => !n.read).length);

  async markRead(id: number): Promise<void> {
    this.list.update((items) => items?.map((n) => (n.id === id ? { ...n, read: true } : n)));
    await delay(200); // مؤقت: API call
  }
}
