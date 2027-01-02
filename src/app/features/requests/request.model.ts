export type RequestStatus = 'open' | 'stopped' | 'in_progress' | 'completed';
export type OfferStatus = 'pending' | 'accepted' | 'rejected';

export interface RequestItem {
  id: number;
  title: string;
  description: string;
  tags: string[];
  skillIds: string[];
  city: string;
  offersCount: number;
  budget: number;
  createdAt: string; // ISO
}

export interface RequestFilters {
  q: string;
  skills: string[];
  city: string;
  page: number;
}

export interface Attachment {
  name: string;
  size: string;
  url: string;
}

export interface RequestOwner {
  id: number;
  name: string;
  countryCode: string;
  headline: string;
  online: boolean;
}

export interface Offer {
  id: number;
  freelancerId: number; // صاحب العرض
  freelancerName: string;
  countryCode: string;
  headline: string;
  rating: number;
  reviews: number;
  price: number;
  durationDays: number;
  message: string;
  createdAt: string;
  status: OfferStatus;
}

/** اللي المشتغل بيكتبه في الفورم (الباقي بيتحط تلقائي) */
export interface OfferInput {
  price: number;
  durationDays: number;
  message: string;
}

export interface RequestDetail extends RequestItem {
  status: RequestStatus;
  country: string;
  attachments: Attachment[];
  owner: RequestOwner;
  offers: Offer[];
  deliveredAt?: string; // وقت ما المشتغل سلّم الطلب
}

export interface RequestInput {
  title: string;
  details: string;
  files: File[];
}
export interface DeliveryInput {
  details: string;
  files: File[];
}

/** طلب خاص بصاحبه (لصفحة "طلباتي"): حالته + العرض اللي اتقبل (لو فيه) */
export interface MyRequest extends RequestItem {
  status: RequestStatus;
  accepted: Offer | null;
}

/** عرض قدّمته أنا (لصفحة "العروض"): العرض + الطلب اللي اتقدّم عليه وحالته */
export interface MyOffer {
  offer: Offer;
  request: RequestItem;
  requestStatus: RequestStatus;
  delivered: boolean;
}

/** اللي بيتبعت لما نحفظ طلب: القيم الجديدة + أسماء المرفقات القديمة اللي هتفضل */
export interface RequestUpdate extends RequestInput {
  keepAttachments: string[];
}
