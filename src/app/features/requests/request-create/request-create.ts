import { DOCUMENT } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/auth/auth-service';
import { FileUpload } from '../../../shared/ui/file-upload/file-upload';
import { FormField } from '../../../shared/ui/form-field/form-field';
import { FormPage } from '../../../shared/ui/form-page/form-page';
import { RequestsService } from '../requests-service';

@Component({
  selector: 'sg-request-create',
  imports: [ReactiveFormsModule, FormPage, FormField, FileUpload],
  templateUrl: './request-create.html',
})
export class RequestCreate {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly service = inject(RequestsService);
  private readonly auth = inject(AuthService);
  private readonly doc = inject(DOCUMENT);

  protected readonly detailsHint = 'التفاصيل\n\nالميزانية\nحضور أو عن بعد\nالوقت أو المدة للتنفيذ';
  protected readonly submitting = signal(false);
  protected readonly serverError = signal<string | null>(null);

  // مسودة جاية من فورم الرئيسية (لو موجودة)
  private readonly draft = this.doc.defaultView?.history.state?.draft as
    Partial<{ title: string; details: string }> | undefined;

  protected readonly form = this.fb.nonNullable.group({
    title: [
      this.draft?.title ?? '',
      [
        Validators.required,
        Validators.pattern(/\S/),
        Validators.minLength(5),
        Validators.maxLength(100),
      ],
    ],
    details: [
      this.draft?.details ?? '',
      [
        Validators.required,
        Validators.pattern(/\S/),
        Validators.minLength(10),
        Validators.maxLength(2000),
      ],
    ],
    files: [[] as File[]],
  });

  protected async submit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const user = this.auth.user();
    if (!user || this.submitting()) return;

    this.submitting.set(true);
    this.serverError.set(null);
    try {
      const { title, details, files } = this.form.getRawValue();
      const id = await this.service.create(
        { title: title.trim(), details: details.trim(), files },
        user,
      );
      await this.router.navigate(['/requests', id]);
    } catch {
      this.serverError.set('تعذر إرسال الطلب، حاول مرة أخرى');
    } finally {
      this.submitting.set(false);
    }
  }
}
