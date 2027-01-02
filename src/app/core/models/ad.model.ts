export interface Freelancer {
  name: string;
  countryCode: string; // ISO alpha-2 بحروف صغيرة: 'sa'
  rating: number;
  reviews: number;
  avatar?: string;
}

export interface Ad {
  id: number;
  title: string;
  description: string;
  image: string;
  price: number;
  createdAt: string; // ISO
  city: string;
  skillIds: string[];
  ownerId?: number;
  freelancer: Freelancer;
}

export interface AdInput {
  title: string;
  details: string;
  price: number | null;
  images: File[];
}

export type AdStatus = 'active' | 'stopped';

export interface AdOwner {
  id: number;
  name: string;
  countryCode: string;
  headline: string;
  online: boolean;
  rating: number;
  reviews: number;
  completion: number;
  phone: string;
}

export interface AdReply {
  id: number;
  authorName: string;
  headline: string;
  text: string;
  createdAt: string;
  byOwner: boolean;
}

export interface AdComment {
  id: number;
  authorName: string;
  headline: string;
  rating: number;
  reviews: number;
  text: string;
  createdAt: string;
  replies: AdReply[];
}

export interface AdDetail extends Ad {
  status: AdStatus;
  country: string;
  images: string[];
  owner: AdOwner;
  comments: AdComment[];
  similar: Ad[];
  nextId: number | null; // "الإعلان التالي"
}

export interface ReportInput {
  reason: string;
  details: string;
}

export interface MyAd extends Ad {
  status: AdStatus;
}

export interface AdClient {
  name: string;
  countryCode: string;
  headline: string;
  online: boolean;
}

/** طلب خدمة جاي من إعلان (للمشتغل صاحب الإعلان) */
export interface AdOrder {
  id: number;
  ad: Ad;
  client: AdClient;
  price: number;
  durationDays: number;
  status: 'in_progress' | 'completed';
  delivered: boolean;
  note: string;
}

/** نفس الفكرة للإعلان: القيم الجديدة + الصور القديمة اللي هتفضل */
export interface AdUpdate extends AdInput {
  keepImages: string[];
}
