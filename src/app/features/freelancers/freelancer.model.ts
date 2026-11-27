import { ListFilters } from '../../shared/utils/list-filters';

export interface FreelancerItem {
  id: number;
  name: string;
  countryCode: string; // ISO alpha-2 بحروف صغيرة
  headline: string; // المسمى: مبرمج، مصمم...
  description: string;
  skillIds: string[]; // بنخزّن المعرّفات، والأسماء بتتجاب من skills.ts وقت العرض
  rating: number;
  reviews: number;
  online: boolean;
  completion: number; // نسبة اكتمال الملف الشخصي (0 إلى 100)
  country: string;
  city: string;
  avatar?: string;
}

/** نفس فلاتر القوائم + التقييم الأدنى + "المتصلين فقط" */
export interface FreelancerFilters extends ListFilters {
  rating: number; // 0 = بدون فلتر، أو من 1 لـ 5
  online: boolean;
}
