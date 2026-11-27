import { ListFilters } from '../../shared/utils/list-filters';
import { Ad } from '../../core/models/ad.model';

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

export interface Review {
  id: number;
  title: string; // اسم العمل اللي اتقيّم
  rating: number;
  text: string;
  createdAt: string;
}

/** شهادة أو دورة أو عمل سابق، ومعاها مستوى الكفاءة (من 1 لـ 5) */
export interface Credential {
  id: number;
  title: string;
  level: number;
}
export interface LanguageLevel {
  id: number;
  name: string;
  level: number;
}

export interface FreelancerProfile extends FreelancerItem {
  bio: string;
  email: string;
  phone: string;
  lastSeenAt: string;
  stats: { completedJobs: number; responses: number; clients: number };
  ratingBreakdown: { label: string; value: number }[];
  comments: Review[]; // ليه مش reviews؟ لأن FreelancerItem.reviews هو العدد (number)
  credentials: Credential[];
  languages: LanguageLevel[];
  verifications: { label: string; verified: boolean }[];
  badges: { label: string; icon: string }[];
  externalSites: { name: string; url: string }[];
  portfolio: { id: number; url: string; alt: string }[];
  ads: Ad[];
}

/** اللي العميل بيكتبه في نافذة "شغلني" */
export interface HireRequest {
  subject: string;
  details: string;
}
