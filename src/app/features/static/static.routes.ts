import { Route, Routes } from '@angular/router';

/** صفحة لسه ما اتصممتش: بنبعتلها العنوان في data (ويروح للـ input) وفي title (لتبويب المتصفح) */
const comingSoon = (path: string, title: string): Route => ({
  path,
  title,
  data: { title },
  loadComponent: () => import('./coming-soon/coming-soon').then((m) => m.ComingSoonPage),
});

export const STATIC_ROUTES: Routes = [
  {
    path: 'faq',
    title: 'الأسئلة الشائعة',
    loadComponent: () => import('./faq/faq').then((m) => m.FaqPage),
  },
  {
    path: 'terms',
    title: 'شروط الاستخدام',
    loadComponent: () => import('./terms/terms').then((m) => m.TermsPage),
  },
  {
    path: 'about',
    title: 'معلومات عن شغل',
    loadComponent: () => import('./about/about').then((m) => m.AboutPage),
  },
  {
    path: 'contact',
    title: 'تواصل معنا',
    loadComponent: () => import('./contact/contact').then((m) => m.ContactPage),
  },

  // صفحات لسه ما اتصممتش (روابط الفوتر)
  comingSoon('guarantee', 'ضمان حقوقك'),
  comingSoon('companies', 'الشركاء'),
  comingSoon('articles', 'المقالات'),
  comingSoon('help', 'مركز المساعدة'),
  comingSoon('partners', 'قدم كشريك'),
  comingSoon('categories', 'تصفح كل الفئات'),
];
