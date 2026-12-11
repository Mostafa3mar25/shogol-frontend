import { FreelancerProfile } from '../freelancers/freelancer.model';

/** ملف المستخدم الحالي: نفس بيانات الملف العام + حقول خاصة بصاحب الحساب */
export interface AccountProfile extends FreelancerProfile {
  nameEn: string;
  gender: 'male' | 'female' | '';
  nationality: string; // كود الدولة (sa)
  entity: 'individual' | 'company';
  nationalIdLast4: string; // آخر 4 بس: الرقم الكامل عمره ما بيرجع للواجهة
  region: string;
  available: boolean; // متاح لاستقبال الطلبات
  pendingOffers: number; // عروض معلقة (للنقطة الصفراء)
}

/** اللي بيتبعت لما المستخدم يحفظ */
export interface ProfileUpdate {
  name: string;
  nameEn: string;
  email: string;
  headline: string;
  gender: AccountProfile['gender'];
  nationality: string;
  entity: AccountProfile['entity'];
  nationalId: string | null; // null = بدون تغيير
  bio: string;
  countryCode: string;
  city: string;
  region: string;
  skillIds: string[];
  credentials: { title: string; level: number }[];
  languages: { name: string; level: number }[];
  externalSites: { name: string; url: string }[];
  keepPortfolio: number[]; // أرقام الصور القديمة اللي هتفضل
  newPortfolio: File[]; // صور جديدة
}

/** طرف في صفقة (عميل أو مشتغل) كما بيظهر في كارت الصفقة */
export interface DealParty {
  name: string;
  countryCode: string;
  headline: string;
  online: boolean;
}
