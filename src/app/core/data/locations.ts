export interface Country {
  code: string; // ISO alpha-2 بحروف صغيرة
  name: string; // اسم الدولة
  nationality: string; // الجنسية
  cities: string[];
}

// مؤقتاً قائمة مختصرة، وبعدين تيجي من الـ API
export const COUNTRIES: Country[] = [
  {
    code: 'sa',
    name: 'السعودية',
    nationality: 'سعودي',
    cities: [
      'الرياض',
      'جدة',
      'مكة المكرمة',
      'المدينة المنورة',
      'الدمام',
      'الخبر',
      'الطائف',
      'تبوك',
      'بريدة',
      'أبها',
    ],
  },
  {
    code: 'eg',
    name: 'مصر',
    nationality: 'مصري',
    cities: [
      'القاهرة',
      'الجيزة',
      'الإسكندرية',
      'المنصورة',
      'طنطا',
      'أسيوط',
      'الأقصر',
      'أسوان',
      'بورسعيد',
      'السويس',
    ],
  },
  {
    code: 'ae',
    name: 'الإمارات',
    nationality: 'إماراتي',
    cities: ['دبي', 'أبوظبي', 'الشارقة', 'عجمان', 'رأس الخيمة', 'العين'],
  },
  {
    code: 'kw',
    name: 'الكويت',
    nationality: 'كويتي',
    cities: ['مدينة الكويت', 'حولي', 'الفروانية', 'الأحمدي', 'الجهراء'],
  },
  { code: 'qa', name: 'قطر', nationality: 'قطري', cities: ['الدوحة', 'الريان', 'الوكرة', 'الخور'] },
  {
    code: 'bh',
    name: 'البحرين',
    nationality: 'بحريني',
    cities: ['المنامة', 'المحرق', 'الرفاع', 'مدينة عيسى'],
  },
  {
    code: 'om',
    name: 'سلطنة عُمان',
    nationality: 'عماني',
    cities: ['مسقط', 'صلالة', 'صحار', 'نزوى'],
  },
  {
    code: 'jo',
    name: 'الأردن',
    nationality: 'أردني',
    cities: ['عمّان', 'إربد', 'الزرقاء', 'العقبة'],
  },
  { code: 'sy', name: 'سوريا', nationality: 'سوري', cities: ['دمشق', 'حلب', 'حمص', 'اللاذقية'] },
  { code: 'ye', name: 'اليمن', nationality: 'يمني', cities: ['صنعاء', 'عدن', 'تعز', 'الحديدة'] },
];
