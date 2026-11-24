import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../auth/auth-service';

@Component({
  selector: 'sg-navbar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss',
})
export class Navbar {
  protected readonly auth = inject(AuthService);
  protected readonly open = signal(false);

  protected readonly links = [
    { label: 'الرئيسية', path: '/', exact: true },
    { label: 'الإعلانات', path: '/ads', exact: false },
    { label: 'الطلبات', path: '/requests', exact: false },
    { label: 'المشتغلين', path: '/freelancers', exact: false },
    { label: 'تواصل معنا', path: '/contact', exact: false },
  ];
}
