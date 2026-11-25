import { Injectable, signal } from '@angular/core';

export type Role = 'freelancer' | 'client';
export type Entity = 'individual' | 'company';

export interface Credentials {
  username: string;
  fullName: string;
  email: string;
  password: string;
}

export interface LocationData {
  nationality: string;
  country: string;
  city: string;
}

/** حالة خطوات التسجيل بين الشاشات (في الذاكرة فقط، ما تخزنهاش في localStorage) */
@Injectable({ providedIn: 'root' })
export class RegistrationStore {
  readonly role = signal<Role | null>(null);
  readonly entity = signal<Entity | null>(null);
  readonly phone = signal('');
  readonly phoneVerified = signal(false);
  readonly credentials = signal<Credentials | null>(null);
  readonly location = signal<LocationData | null>(null);

  reset(): void {
    this.role.set(null);
    this.entity.set(null);
    this.phone.set('');
    this.phoneVerified.set(false);
    this.credentials.set(null);
    this.location.set(null);
  }
}
