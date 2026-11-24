import { Injectable, signal } from '@angular/core';
import { Ad } from '@core/models/ad.model';

const MOCK_ADS: Ad[] = Array.from({ length: 4 }, (_, i) => ({
  id: i + 1,
  title: 'متخصص تطبيقات الويب التقدمية',
  description: 'مصمم جرافيك محترف أعمل مع شركات متعددة ولدي خبرة واسعة في هذا المجال',
  image: `images/ads/ad-${i + 1}.jpg`,
  price: 250,
  postedAgo: 'قبل 30 دقيقة',
  freelancer: { name: 'عدنان السوري', countryCode: 'sa', rating: 4.2, reviews: 22 },
}));

@Injectable({ providedIn: 'root' })
export class AdsService {
  // مؤقتاً Mock، وهنستبدله بـ httpResource لما الـ API يجهز
  readonly featured = signal<Ad[]>(MOCK_ADS).asReadonly();
}
