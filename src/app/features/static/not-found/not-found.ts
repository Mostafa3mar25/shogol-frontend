import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'sg-not-found',
  imports: [RouterLink],
  template: `
    <div class="container py-5 text-center">
      <div class="display-1 fw-bold" style="color: var(--sg-teal)" aria-hidden="true">404</div>
      <h1 class="h4 fw-bold mb-2">الصفحة غير موجودة</h1>
      <p class="text-secondary mb-4">ربما تم نقل الصفحة أو أن الرابط غير صحيح.</p>

      <div class="d-flex justify-content-center flex-wrap gap-2">
        <a routerLink="/" class="btn btn-primary">الرئيسية</a>
        <a routerLink="/requests" class="btn btn-outline-primary">تصفح الطلبات</a>
        <a routerLink="/freelancers" class="btn btn-outline-primary">تصفح المشتغلين</a>
      </div>
    </div>
  `,
})
export class NotFoundPage {}
