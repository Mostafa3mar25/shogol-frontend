import { Component, OnInit, computed, inject, input, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdUpdate } from '../../../../core/models/ad.model';
import { DigitsOnly } from '../../../../shared/directives/digits-only';
import { FileUpload } from '../../../../shared/ui/file-upload/file-upload';
import { FormField } from '../../../../shared/ui/form-field/form-field';

export interface AdFormInitial {
  title: string;
  details: string;
  price: number; // 0 = السعر عند التواصل
}

const MAX_IMAGES = 8;

@Component({
  selector: 'sg-ad-form',
  imports: [ReactiveFormsModule, FormField, FileUpload, DigitsOnly],
  templateUrl: './ad-form.html',
  styles: `
    .sg-thumb {
      position: relative;
      width: 72px;
      height: 72px;
      overflow: hidden;
      background: #e9edf1;
      border-radius: 0.5rem;
    }
    .sg-thumb img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .sg-thumb-x {
      position: absolute;
      top: 2px;
      inset-inline-end: 2px;
      width: 20px;
      height: 20px;
      border: 0;
      border-radius: 50%;
      background: rgba(2, 56, 90, 0.85);
      color: #fff;
      line-height: 1;
    }
  `,
})
export class AdForm implements OnInit {
  private readonly fb = inject(FormBuilder);

  readonly initial = input<AdFormInitial | null>(null);
  /** صور موجودة أصلاً (في التعديل) */
  readonly images = input<string[]>([]);
  readonly submitLabel = input('نشر الإعلان');
  readonly busy = input(false);
  readonly error = input<string | null>(null);
  readonly submitted = output<AdUpdate>();

  private readonly removed = signal<string[]>([]);
  protected readonly kept = computed(() =>
    this.images().filter((u) => !this.removed().includes(u)),
  );
  /** المتاح للصور الجديدة بعد اللي لسه موجود */
  protected readonly maxNew = computed(() => Math.max(0, MAX_IMAGES - this.kept().length));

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
    price: ['', Validators.pattern(/^[1-9]\d{0,6}$/)], // اختياري، وبس لو اتكتب لازم يكون رقم صحيح
    images: [[] as File[]],
  });

  ngOnInit(): void {
    const v = this.initial();
    if (v) {
      this.form.patchValue({
        title: v.title,
        details: v.details,
        price: v.price > 0 ? String(v.price) : '',
      });
    }
  }

  dirty(): boolean {
    return this.form.dirty;
  }

  markSaved(): void {
    this.form.markAsPristine();
  }

  protected removeImage(url: string): void {
    this.removed.update((list) => [...list, url]);
    this.form.markAsDirty();
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { title, details, price, images } = this.form.getRawValue();
    this.submitted.emit({
      title: title.trim(),
      details: details.trim(),
      price: price ? Number(price) : null,
      images,
      keepImages: this.kept(),
    });
  }
}
