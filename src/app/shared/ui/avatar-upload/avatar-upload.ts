import { Component, DestroyRef, forwardRef, inject, input, signal } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'sg-avatar-upload',
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => AvatarUpload), multi: true },
  ],
  template: `
    <div class="sg-avatar">
      <div class="sg-box">
        @if (preview(); as src) {
          <img [src]="src" alt="الصورة الشخصية" />
        } @else {
          <i class="bi bi-person"></i>
        }
      </div>
      <input
        #picker
        type="file"
        class="d-none"
        accept="image/png,image/jpeg,image/webp"
        [disabled]="disabled()"
        (change)="onPick(picker)"
      />
      <button
        type="button"
        class="sg-cam"
        [disabled]="disabled()"
        aria-label="تغيير الصورة الشخصية"
        (click)="picker.click()"
      >
        <i class="bi bi-camera-fill"></i>
      </button>
    </div>
    @if (error()) {
      <div class="sg-error" role="alert">{{ error() }}</div>
    }
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      align-items: center;
    }
    .sg-avatar {
      position: relative;
      width: 112px;
      height: 112px;
    }
    .sg-box {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      font-size: 3.5rem;
      color: #6b7785;
      background: #fff;
      border: 1px solid #9aa5b1;
      border-radius: 0.75rem;
    }
    .sg-box img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .sg-cam {
      position: absolute;
      right: -10px;
      bottom: -10px;
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 0;
      border-radius: 0.5rem;
      background: var(--sg-teal);
      color: #fff;
    }
    .sg-error {
      margin-top: 0.75rem;
      font-size: 0.8rem;
      color: var(--bs-danger, #dc3545);
    }
  `,
})
export class AvatarUpload implements ControlValueAccessor {
  readonly maxSizeMb = input(3);

  protected readonly preview = signal<string | null>(null);
  protected readonly disabled = signal(false);
  protected readonly error = signal<string | null>(null);

  private url: string | null = null;
  private onChange: (v: File | null) => void = () => {};
  private onTouched: () => void = () => {};

  constructor() {
    inject(DestroyRef).onDestroy(() => this.setPreview(null));
  }

  writeValue(v: File | null): void {
    this.setPreview(v);
  }
  registerOnChange(fn: (v: File | null) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(d: boolean): void {
    this.disabled.set(d);
  }

  protected onPick(el: HTMLInputElement): void {
    const file = el.files?.[0];
    el.value = '';
    if (!file) return;

    if (!/^image\/(png|jpeg|webp)$/.test(file.type)) {
      this.error.set('اختر صورة بصيغة PNG أو JPG أو WebP');
    } else if (file.size > this.maxSizeMb() * 1024 * 1024) {
      this.error.set(`حجم الصورة أكبر من ${this.maxSizeMb()}MB`);
    } else {
      this.error.set(null);
      this.setPreview(file);
      this.onChange(file);
    }
    this.onTouched();
  }

  private setPreview(file: File | null): void {
    if (this.url) URL.revokeObjectURL(this.url);
    this.url = file ? URL.createObjectURL(file) : null;
    this.preview.set(this.url);
  }
}
