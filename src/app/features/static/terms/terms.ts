import { Component } from '@angular/core';
import { StaticPage } from '../../../shared/ui/static-page/static-page';

@Component({
  selector: 'sg-terms',
  imports: [StaticPage],
  template: `
    <sg-static-page title="شروط الاستخدام">
      <div class="alert alert-warning small" role="note">
        نص تجريبي، يُستبدل بالشروط المعتمدة من الشركة قبل الإطلاق.
      </div>

      <section class="mb-4">
        <h2 class="sg-h">قبول الشروط</h2>
        <p class="text-secondary">
          باستخدامك منصة شغل فإنك توافق على هذه الشروط. إذا لم توافق عليها فنرجو عدم استخدام المنصة.
        </p>
      </section>

      <section class="mb-4">
        <h2 class="sg-h">استخدام المنصة</h2>
        <ul class="sg-bullets">
          <li>تقديم بيانات صحيحة ومحدّثة عند إنشاء الحساب.</li>
          <li>المحافظة على سرية بيانات الدخول وعدم مشاركتها.</li>
          <li>عدم استخدام المنصة في أي نشاط مخالف للأنظمة.</li>
        </ul>
      </section>

      <section class="mb-4">
        <h2 class="sg-h">العروض والتنفيذ</h2>
        <p class="text-secondary">
          يتم الاتفاق على قيمة العمل ومدة تنفيذه بين العميل والمشتغل من خلال العرض المقبول.
        </p>
      </section>

      <section>
        <h2 class="sg-h">تعديل الشروط</h2>
        <p class="text-secondary mb-0">
          قد تُحدَّث هذه الشروط من وقت لآخر، وتُعلن التحديثات في هذه الصفحة.
        </p>
      </section>
    </sg-static-page>
  `,
})
export class TermsPage {}
