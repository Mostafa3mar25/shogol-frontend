import { FreelancerProfile } from '../freelancers/freelancer.model';

/** ملف المستخدم الحالي: نفس بيانات الملف العام + حقول خاصة بصاحب الحساب */
export interface AccountProfile extends FreelancerProfile {
  gender: 'male' | 'female' | '';
  available: boolean; // متاح لاستقبال الطلبات
  pendingOffers: number; // عروض معلقة (للنقطة الصفراء)
}

/** طرف في صفقة (عميل أو مشتغل) كما بيظهر في كارت الصفقة */
export interface DealParty {
  name: string;
  countryCode: string;
  headline: string;
  online: boolean;
}
