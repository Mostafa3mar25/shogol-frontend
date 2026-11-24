import { Injectable, computed, signal } from '@angular/core';

export interface User {
  id: number;
  name: string;
  role: 'freelancer' | 'client';
  avatar?: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly _user = signal<User | null>(null);

  readonly user = this._user.asReadonly();
  readonly isLoggedIn = computed(() => this._user() !== null);

  // مؤقت: هنستبدله بالـ API الحقيقي في مرحلة Auth
  loginMock(): void {
    this._user.set({ id: 1, name: 'عدنان السوري', role: 'freelancer' });
  }

  logout(): void {
    this._user.set(null);
  }
}
