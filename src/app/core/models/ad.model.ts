export interface Freelancer {
  name: string;
  countryCode: string; // ISO alpha-2 صغير: 'sa'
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
  postedAgo: string; // مؤقتاً نص، وبعدين Pipe
  freelancer: Freelancer;
}
