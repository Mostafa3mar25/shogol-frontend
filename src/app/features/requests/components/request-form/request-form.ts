import { Component, OnInit, computed, inject, input, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { FileUpload } from '../../../../shared/ui/file-upload/file-upload';
import { FormField } from '../../../../shared/ui/form-field/form-field';
import { Attachment, RequestUpdate } from '../../request.model';

export interface RequestFormInitial {
  title: string;
  details: string;
}

@Component({
  selector: 'sg-request-form',
  imports: [ReactiveFormsModule, FormField, FileUpload],
  templateUrl: './request-form.html',
})
export class RequestForm implements OnInit {
  private readonly fb = inject(FormBuilder);

  /** قيم ابتدائية (مسودة من الرئيسية، أو الطلب الحالي في التعديل) */
  readonly initial = input<RequestFormInitial | null>(null);
  /** مرفقات موجودة أصلاً (في التعديل) */
  readonly attachments = input<Attachment[]>([]);
  readonly submitLabel = input('ارسال');
  readonly busy = input(false);
  readonly error = input<string | null>(null);
  readonly submitted = output<RequestUpdate>();

  protected readonly detailsHint = 'التفاصيل\n\nالميزانية\nحضور أو عن بعد\nالوقت أو المدة للتنفيذ';

  private readonly removed = signal<string[]>([]);
  protected readonly kept = computed(() =>
    this.attachments().filter((a) => !this.removed().includes(a.name)),
  );

  protected readonly form = this.fb.nonNullable.group({
    title: [
      '',
      [
        Validators.required,
        Validators.pattern(/\S/),
        Validators.minLength(5),
        Validators.maxLength(100),
      ],
    ],
    details: [
      '',
      [
        Validators.required,
        Validators.pattern(/\S/),
        Validators.minLength(10),
        Validators.maxLength(2000),
      ],
    ],
    files: [[] as File[]],
  });

  // الـ input مش جاهز في الـ constructor، فنعبّي الفورم هنا
  ngOnInit(): void {
    const v = this.initial();
    if (v) this.form.patchValue({ title: v.title, details: v.details });
  }

  /** للصفحة (للـ Guard): في تعديلات غير محفوظة؟ */
  dirty(): boolean {
    return this.form.dirty;
  }

  /** الصفحة بتناديها بعد ما الحفظ ينجح */
  markSaved(): void {
    this.form.markAsPristine();
  }

  protected removeAttachment(name: string): void {
    this.removed.update((list) => [...list, name]);
    this.form.markAsDirty(); // الحذف مش حقل في الفورم، فبنعلّمه بإيدينا
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { title, details, files } = this.form.getRawValue();
    this.submitted.emit({
      title: title.trim(),
      details: details.trim(),
      files,
      keepAttachments: this.kept().map((a) => a.name),
    });
  }
}
