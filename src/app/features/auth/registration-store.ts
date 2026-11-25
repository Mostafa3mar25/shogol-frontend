import { Injectable, signal } from '@angular/core';

export type Role = 'freelancer' | 'client';
export type Entity = 'individual' | 'company';

/** حالة خطوات التسجيل بين الشاشات */
@Injectable({ providedIn: 'root' })
export class RegistrationStore {
  readonly role = signal<Role | null>(null);
  readonly entity = signal<Entity | null>(null);
  readonly phone = signal('');
  readonly phoneVerified = signal(false);

  reset(): void {
    this.role.set(null);
    this.entity.set(null);
    this.phone.set('');
    this.phoneVerified.set(false);
  }
}
