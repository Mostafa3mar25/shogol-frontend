import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class AuthApiService {
  private delay(ms = 700): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  // مؤقت: هنستبدلهم بـ HttpClient لما الـ API يجهز
  async sendOtp(_phone: string): Promise<void> {
    await this.delay();
  }

  /** مؤقت: أي كود صحيح ما عدا 0000 (عشان تجرب حالة الخطأ) */
  async verifyOtp(_phone: string, code: string): Promise<boolean> {
    await this.delay();
    return code !== '0000';
  }
}
