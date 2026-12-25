import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { StaticPage } from '../../../shared/ui/static-page/static-page';

@Component({
  selector: 'sg-about',
  imports: [RouterLink, StaticPage],
  template: `
    <sg-static-page title="معلومات عن شغل">
      <div class="alert alert-warning small" role="note">
        نص تجريبي، يُستبدل بنص التعريف المعتمد قبل الإطلاق.
      </div>

      <section class="mb-4">
        <h2 class="sg-h">من نحن</h2>
        <p class="text-secondary">
          شغل منصة عربية تربط أصحاب الأعمال والأفراد بالمشتغلين المستقلين، لتسهيل طلب الخدمات
          والحصول على عروض مناسبة.
        </p>
      </section>

      <section class="mb-4">
        <h2 class="sg-h">كيف تعمل المنصة</h2>
        <ul class="sg-bullets">
          <li>اطلب خدمة، أو تصفّح إعلانات المشتغلين.</li>
          <li>تصلك عروض من مشتغلين مناسبين لطلبك.</li>
          <li>اختر العرض الأنسب وتواصل مع المشتغل.</li>
          <li>استلم العمل وأكّد اكتماله.</li>
        </ul>
      </section>

      <section class="mb-4">
        <h2 class="sg-h">للمشتغلين</h2>
        <p class="text-secondary">
          أنشئ ملفك وأبرز مهاراتك، ثم قدّم عروضك أو انشر إعلاناتك للوصول إلى العملاء.
        </p>
      </section>

      <a routerLink="/requests/new" class="btn btn-primary">اطلب عرض سعر</a>
    </sg-static-page>
  `,
})
export class AboutPage {}
