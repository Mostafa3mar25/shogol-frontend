export interface Platform {
  key: string;
  label: string;
}

/** مواقع الشغل الأخرى (بترتيب التصميم، وخمسات مضافة لأنها في البروفايل العام) */
export const PLATFORMS: Platform[] = [
  { key: 'haraj', label: 'حراج' },
  { key: 'mostaql', label: 'مستقل' },
  { key: 'khamsat', label: 'خمسات' },
  { key: 'bahr', label: 'بحر' },
  { key: 'pinterest', label: 'بنترست' },
  { key: 'freelancer', label: 'فري لانسر' },
  { key: 'upwork', label: 'اب وورك' },
  { key: 'instagram', label: 'انستقرام' },
  { key: 'twitter', label: 'تويتر' },
  { key: 'facebook', label: 'فيسبوك' },
  { key: 'other', label: 'أخرى' },
];
