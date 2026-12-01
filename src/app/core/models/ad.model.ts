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
  freelancer: Freelancer;
}

export interface AdInput {
  title: string;
  details: string;
  price: number | null;
  images: File[];
}
