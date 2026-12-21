import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../auth/auth-service';
import { NotificationsService } from '../../services/notifications-service';
import { MessagesService } from '../../services/messages-service';

@Component({
  selector: 'sg-navbar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss',
})
export class Navbar {
  private readonly router = inject(Router);

  protected readonly auth = inject(AuthService);
  protected readonly notifications = inject(NotificationsService);
  protected readonly open = signal(false);
  protected readonly messages = inject(MessagesService);

  protected readonly links = [
    { label: 'الرئيسية', path: '/', exact: true },
    { label: 'الإعلانات', path: '/ads', exact: false },
    { label: 'الطلبات', path: '/requests', exact: false },
    { label: 'المشتغلين', path: '/freelancers', exact: false },
    { label: 'تواصل معنا', path: '/contact', exact: false },
  ];

  protected logout(): void {
    this.auth.logout();
    this.open.set(false);
    this.router.navigateByUrl('/'); // عشان ما يفضلش على صفحة محمية بعد الخروج
  }
}
