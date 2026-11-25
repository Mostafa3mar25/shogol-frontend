import { Injectable } from '@angular/core';
import { User } from './auth-service';

export interface RegisterPayload {
  role: 'freelancer' | 'client';
  entity: 'individual' | 'company';
  phone: string;
  username: string;
  fullName: string;
  email: string;
  password: string;
  nationality: string;
  country: string;
  city: string;
}

@Injectable({ providedIn: 'root' })
export class AuthApiService {
  private delay(ms = 700): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  // كل الدوال دي مؤقتة وهنستبدلها بـ HttpClient لما الـ API يجهز
  async sendOtp(_phone: string): Promise<void> {
    await this.delay();
  }

  /** أي كود صحيح ما عدا 0000 (عشان تجرب حالة الخطأ) */
  async verifyOtp(_phone: string, code: string): Promise<boolean> {
    await this.delay();
    return code !== '0000';
  }

  /** كلمة المرور wrong123 بتفشل (عشان تجرب رسالة الخطأ) */
  async login(_identifier: string, password: string): Promise<User> {
    await this.delay();
    if (password === 'wrong123') throw new Error('invalid_credentials');
    return { id: 1, name: 'عدنان السوري', role: 'freelancer' };
  }

  async register(payload: RegisterPayload): Promise<User> {
    await this.delay(900);
    return { id: 2, name: payload.fullName, role: payload.role };
  }
}
