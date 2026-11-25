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

  signIn(user: User): void {
    this._user.set(user);
  }

  logout(): void {
    this._user.set(null);
  }
}
