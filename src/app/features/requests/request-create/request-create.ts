import { DOCUMENT } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/auth/auth-service';
import { FormPage } from '../../../shared/ui/form-page/form-page';
import { RequestForm, RequestFormInitial } from '../components/request-form/request-form';
import { RequestUpdate } from '../request.model';
import { RequestsService } from '../requests-service';

@Component({
  selector: 'sg-request-create',
  imports: [FormPage, RequestForm],
  templateUrl: './request-create.html',
})
export class RequestCreate {
  private readonly router = inject(Router);
  private readonly service = inject(RequestsService);
  private readonly auth = inject(AuthService);
  private readonly doc = inject(DOCUMENT);

  protected readonly submitting = signal(false);
  protected readonly serverError = signal<string | null>(null);

  // مسودة جاية من فورم الرئيسية (لو موجودة)
  protected readonly initial: RequestFormInitial | null = (() => {
    const draft = this.doc.defaultView?.history.state?.draft as
      Partial<RequestFormInitial> | undefined;
    return draft ? { title: draft.title ?? '', details: draft.details ?? '' } : null;
  })();

  protected async submit(value: RequestUpdate): Promise<void> {
    const user = this.auth.user();
    if (!user || this.submitting()) return;

    this.submitting.set(true);
    this.serverError.set(null);
    try {
      const id = await this.service.create(value, user);
      await this.router.navigate(['/requests', id]);
    } catch {
      this.serverError.set('تعذر إرسال الطلب، حاول مرة أخرى');
    } finally {
      this.submitting.set(false);
    }
  }
}
