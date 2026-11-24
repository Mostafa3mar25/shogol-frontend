import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/auth/auth-service';

@Component({
  selector: 'sg-login',
  template: `
    <h2 class="h5 text-center mb-3">تسجيل الدخول</h2>
    <button class="btn btn-primary w-100" (click)="login()">دخول تجريبي</button>
  `,
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected login(): void {
    this.auth.loginMock();
    this.router.navigateByUrl('/');
  }
}
