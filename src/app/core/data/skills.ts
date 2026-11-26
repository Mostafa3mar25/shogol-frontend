export interface Skill {
  id: string;
  name: string;
}
export interface SkillCategory {
  id: string;
  name: string;
  skills: Skill[];
}

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: 'programming',
    name: 'برمجة',
    skills: [
      { id: 'web-dev', name: 'تطوير مواقع الويب' },
      { id: 'web-design', name: 'تصميم مواقع' },
      { id: 'wordpress', name: 'ووردبريس' },
      { id: 'mobile-apps', name: 'تطبيقات الجوال' },
      { id: 'desktop-apps', name: 'برامج سطح المكتب' },
    ],
  },
  {
    id: 'photography',
    name: 'تصوير فوتوغرافي',
    skills: [
      { id: 'product-photo', name: 'تصوير منتجات' },
      { id: 'portrait', name: 'تصوير بورتريه' },
      { id: 'events-photo', name: 'تصوير مناسبات' },
      { id: 'photo-editing', name: 'تعديل الصور' },
    ],
  },
  {
    id: 'design',
    name: 'تصميم',
    skills: [
      { id: 'logo', name: 'تصميم شعارات' },
      { id: 'branding', name: 'هوية بصرية' },
      { id: 'ui-ux', name: 'تصميم واجهات المستخدم' },
      { id: 'social-design', name: 'تصاميم السوشيال ميديا' },
    ],
  },
  {
    id: 'video',
    name: 'تصوير فيديو',
    skills: [
      { id: 'video-shooting', name: 'تصوير فيديو' },
      { id: 'montage', name: 'مونتاج' },
      { id: 'motion', name: 'موشن جرافيك' },
    ],
  },
  {
    id: 'audio',
    name: 'صوتيات',
    skills: [
      { id: 'voiceover', name: 'تعليق صوتي' },
      { id: 'podcast', name: 'تسجيل بودكاست' },
      { id: 'audio-editing', name: 'معالجة الصوت' },
    ],
  },
  {
    id: 'translation',
    name: 'ترجمة',
    skills: [
      { id: 'ar-en', name: 'ترجمة من العربية للإنجليزية' },
      { id: 'en-ar', name: 'ترجمة من الإنجليزية للعربية' },
      { id: 'proofreading', name: 'تدقيق لغوي' },
    ],
  },
  {
    id: 'marketing',
    name: 'تسويق',
    skills: [
      { id: 'seo', name: 'تحسين محركات البحث' },
      { id: 'paid-ads', name: 'إعلانات مدفوعة' },
      { id: 'email-marketing', name: 'تسويق بالبريد' },
    ],
  },
  {
    id: 'social',
    name: 'حسابات التواصل الاجتماعي',
    skills: [
      { id: 'account-mgmt', name: 'إدارة الحسابات' },
      { id: 'content-writing', name: 'كتابة المحتوى' },
    ],
  },
  {
    id: 'microsoft',
    name: 'برامج مايكروسوفت',
    skills: [
      { id: 'excel', name: 'إكسل' },
      { id: 'word', name: 'وورد' },
      { id: 'access', name: 'أكسس' },
    ],
  },
  {
    id: 'presentations',
    name: 'عروض بوربوينت',
    skills: [
      { id: 'ppt-design', name: 'تصميم عروض تقديمية' },
      { id: 'ppt-animation', name: 'حركات وانتقالات' },
    ],
  },
];

export const SKILL_BY_ID: ReadonlyMap<string, Skill> = new Map(
  SKILL_CATEGORIES.flatMap((c) => c.skills).map((s) => [s.id, s] as const),
);
