export type NotificationType = 'ad_comment' | 'offer_accepted' | 'offer_received';

/** سمّيناه AppNotification لأن Notification اسم موجود في المتصفح (نفس درس Request) */
export interface AppNotification {
  id: number;
  type: NotificationType;
  title: string;
  subtitle?: string; // اسم الإعلان مثلاً
  offer?: { price: number; days: number }; // لإشعارات العروض
  link: string[]; // للـ routerLink
  linkLabel: string;
  read: boolean;
  createdAt: string;
}
