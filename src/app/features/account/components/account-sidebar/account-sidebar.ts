import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService, User } from '../../../../core/auth/auth-service';
import { NotificationsService } from '../../../../core/services/notifications-service';
import { Avatar } from '../../../../shared/ui/avatar/avatar';
import { Flag } from '../../../../shared/ui/flag/flag';
import { AccountService } from '../../account-service';

type Role = User['role'];

interface MenuItem {
  key: string;
  label: string;
  icon: string;
  path: string;
  roles?: Role[]; // لو ناقصة يبقى لكل الأدوار
}

const MENU: MenuItem[] = [
  { key: 'profile', label: 'الحساب الشخصي', icon: 'bi-person-fill', path: 'profile' },
  {
    key: 'offers',
    label: 'العروض',
    icon: 'bi-check2-square',
    path: 'offers',
    roles: ['freelancer'],
  },
  { key: 'ads', label: 'إعلاناتي', icon: 'bi-megaphone-fill', path: 'ads', roles: ['freelancer'] },
  {
    key: 'clients',
    label: 'طلبات العملاء',
    icon: 'bi-people-fill',
    path: 'client-requests',
    roles: ['freelancer'],
  },
  { key: 'requests', label: 'طلباتي', icon: 'bi-list-task', path: 'my-requests' },
  { key: 'notifications', label: 'الإشعارات', icon: 'bi-bell-fill', path: 'notifications' },
  { key: 'edit', label: 'تعديل حسابي', icon: 'bi-person-gear', path: 'edit' },
  { key: 'wallet', label: 'المحفظة الإلكترونية', icon: 'bi-wallet2', path: 'wallet' },
  { key: 'settings', label: 'إعدادات الحساب', icon: 'bi-gear-fill', path: 'settings' },
];

const MAX_AVATAR_MB = 3;

@Component({
  selector: 'sg-account-sidebar',
  imports: [RouterLink, RouterLinkActive, Avatar, Flag],
  templateUrl: './account-sidebar.html',
  styleUrl: './account-sidebar.scss',
})
export class AccountSidebar {
  private readonly auth = inject(AuthService);
  private readonly account = inject(AccountService);
  private readonly notifications = inject(NotificationsService);
  private readonly router = inject(Router);

  protected readonly p = computed(() => this.account.me.value() ?? null);
  protected readonly isFreelancer = computed(() => this.auth.user()?.role === 'freelancer');

  protected readonly items = computed(() => {
    const role = this.auth.user()?.role;
    return MENU.filter((i) => !i.roles || (!!role && i.roles.includes(role)));
  });

  /** الأقسام اللي عليها نقطة صفراء */
  protected readonly dots = computed(() => {
    const keys = new Set<string>();
    if ((this.p()?.pendingOffers ?? 0) > 0) keys.add('offers');
    if (this.notifications.unread() > 0) keys.add('notifications');
    return keys;
  });

  protected readonly saving = signal(false);
  protected readonly statusError = signal(false);
  protected readonly avatarError = signal<string | null>(null);

  protected async toggleAvailable(): Promise<void> {
    const p = this.p();
    if (!p || this.saving()) return;

    this.saving.set(true);
    this.statusError.set(false);
    try {
      await this.account.setAvailable(!p.available);
    } catch {
      this.statusError.set(true); // الـ Service رجّع القيمة القديمة بنفسه
    } finally {
      this.saving.set(false);
    }
  }

  protected pickAvatar(picker: HTMLInputElement): void {
    const file = picker.files?.[0];
    picker.value = ''; // عشان اختيار نفس الملف تاني يشتغل
    if (!file) return;

    if (!/^image\/(png|jpeg|webp)$/.test(file.type)) {
      this.avatarError.set('اختر صورة بصيغة PNG أو JPG أو WebP');
    } else if (file.size > MAX_AVATAR_MB * 1024 * 1024) {
      this.avatarError.set(`حجم الصورة أكبر من ${MAX_AVATAR_MB}MB`);
    } else {
      this.avatarError.set(null);
      this.account.setAvatar(file);
    }
  }

  protected logout(): void {
    this.auth.logout();
    this.router.navigateByUrl('/');
  }
}
