import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ContactService } from '../../../../core/services/contact-service';
import { SectionTitle } from '../../../../shared/ui/section-title/section-title';

type ContactField = 'name' | 'email' | 'phone' | 'field' | 'message';

@Component({
  selector: 'sg-home-contact',
  imports: [ReactiveFormsModule, SectionTitle],
  templateUrl: './home-contact.html',
  styleUrl: './home-contact.scss',
})
export class HomeContact {
  private readonly fb = inject(FormBuilder);
  private readonly contact = inject(ContactService);

  protected readonly sending = signal(false);
  protected readonly sent = signal(false);
  protected readonly failed = signal(false);

  // مؤقتاً من الفئات الظاهرة في فلاتر التصميم
  protected readonly fields = [
    'برمجة',
    'تصميم جرافيك',
    'تصوير فيديو',
    'صوتيات',
    'ترجمة',
    'تسويق',
    'حسابات التواصل الاجتماعي',
    'برامج مايكروسوفت',
    'عروض بوربوينت',
  ];

  protected readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, Validators.pattern(/^\+?[0-9]{8,15}$/)]],
    field: ['', Validators.required],
    message: ['', [Validators.required, Validators.minLength(10)]],
  });

  protected invalid(name: ContactField): boolean {
    const c = this.form.controls[name];
    return c.invalid && (c.touched || c.dirty);
  }

  protected async submit(): Promise<void> {
    this.sent.set(false);
    this.failed.set(false);

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.sending.set(true);
    try {
      await this.contact.send(this.form.getRawValue());
      this.sent.set(true);
      this.form.reset();
    } catch {
      this.failed.set(true);
    } finally {
      this.sending.set(false);
    }
  }
}
