import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'sg-footer',
  imports: [RouterLink],
  templateUrl: './footer.html',
  styleUrl: './footer.scss',
})
export class Footer {
  protected readonly year = new Date().getFullYear();
  protected readonly about = [
    { label: 'معلومات عن شغل', path: '/about' },
    { label: 'الأسئلة الشائعة', path: '/faq' },
    { label: 'ضمان حقوقك', path: '/guarantee' },
    { label: 'شروط الاستخدام', path: '/terms' },
  ];

  protected readonly links = [
    { label: 'الشركات', path: '/companies' },
    { label: 'المقالات', path: '/articles' },
    { label: 'مركز المساعدة', path: '/help' },
  ];

  protected readonly pages = [
    { label: 'تسجيل جديد', path: '/auth/account-type' },
    { label: 'قدم كشريك', path: '/partners' },
    { label: 'تصفح كل الفئات', path: '/categories' },
    { label: 'اتصل بنا', path: '/contact' },
  ];

  protected readonly socials = [
    { icon: 'bi-facebook', label: 'Facebook', url: '#' },
    { icon: 'bi-twitter-x', label: 'X', url: '#' },
    { icon: 'bi-instagram', label: 'Instagram', url: '#' },
    { icon: 'bi-snapchat', label: 'Snapchat', url: '#' },
  ];
}
