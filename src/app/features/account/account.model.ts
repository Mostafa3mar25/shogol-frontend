import { FreelancerProfile } from '../freelancers/freelancer.model';

/** ملف المستخدم الحالي: نفس بيانات الملف العام + حقول خاصة بصاحب الحساب */
export interface AccountProfile extends FreelancerProfile {
  gender: 'male' | 'female' | '';
  available: boolean;     // متاح لاستقبال الطلبات
  pendingOffers: number;  // عروض معلقة (للنقطة الصفراء)
}