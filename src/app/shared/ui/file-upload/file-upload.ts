import { Component, computed, forwardRef, input, signal } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'sg-file-upload',
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => FileUpload), multi: true },
  ],
  template: `
    <div
      class="sg-drop"
      [class.dragging]="dragging()"
      (dragover)="onDragOver($event)"
      (dragleave)="dragging.set(false)"
      (drop)="onDrop($event)"
    >
      <input
        #picker
        type="file"
        class="d-none"
        multiple
        [accept]="accept()"
        [disabled]="disabled()"
        (change)="onPick(picker)"
      />
      <button
        type="button"
        class="btn btn-outline-primary btn-sm"
        [disabled]="disabled()"
        (click)="picker.click()"
      >
        <i class="bi bi-plus-lg me-1"></i>{{ label() }}
      </button>
    </div>

    @if (error()) {
      <div class="sg-error" role="alert">{{ error() }}</div>
    } @else {
      <div class="sg-hint">{{ hint() }}</div>
    }

    @if (files().length) {
      <ul class="sg-chips">
        @for (f of files(); track f) {
          <li class="sg-chip">
            <span class="sg-chip-name" [title]="f.name">{{ f.name }}</span>
            <button type="button" [attr.aria-label]="'حذف ' + f.name" (click)="remove($index)">
              ×
            </button>
          </li>
        }
      </ul>
    }
  `,
  styles: `
    :host {
      display: block;
    }
    .sg-drop {
      padding: 0.75rem;
      background: var(--sg-bg);
      border: 1px solid var(--sg-border);
      border-radius: 0.6rem;
      transition: border-color 0.15s;
    }
    .sg-drop.dragging {
      border-color: var(--sg-teal);
      border-style: dashed;
    }
    .sg-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      padding: 0;
      margin: 0.75rem 0 0;
      list-style: none;
    }
    .sg-error {
      margin-top: 0.35rem;
      font-size: 0.8rem;
      color: var(--bs-danger, #dc3545);
    }
    .sg-hint {
      margin-top: 0.35rem;
      font-size: 0.8rem;
      color: var(--sg-muted);
    }
  `,
})
export class FileUpload implements ControlValueAccessor {
  readonly label = input('تحميل الملفات');
  readonly accept = input('image/*,.pdf');
  readonly typesLabel = input('صور أو PDF');
  readonly maxFiles = input(10);
  readonly maxSizeMb = input(5);

  protected readonly files = signal<File[]>([]);
  protected readonly disabled = signal(false);
  protected readonly dragging = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly hint = computed(
    () => `${this.typesLabel()}، حتى ${this.maxFiles()} ملفات، وكل ملف حتى ${this.maxSizeMb()}MB`,
  );

  private onChange: (v: File[]) => void = () => {};
  protected onTouched: () => void = () => {};

  writeValue(v: File[] | null): void {
    this.files.set(v ?? []);
  }
  registerOnChange(fn: (v: File[]) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(d: boolean): void {
    this.disabled.set(d);
  }

  protected onPick(el: HTMLInputElement): void {
    this.add(el.files);
    el.value = ''; // عشان اختيار نفس الملف تاني يشتغل
  }

  protected onDragOver(e: DragEvent): void {
    e.preventDefault();
    if (!this.disabled()) this.dragging.set(true);
  }

  protected onDrop(e: DragEvent): void {
    e.preventDefault();
    this.dragging.set(false);
    if (!this.disabled()) this.add(e.dataTransfer?.files ?? null);
  }

  protected remove(index: number): void {
    const next = this.files().filter((_, i) => i !== index);
    this.files.set(next);
    this.error.set(null);
    this.onChange(next);
    this.onTouched();
  }

  private add(list: FileList | null): void {
    if (!list?.length) return;

    const errors: string[] = [];
    const next = [...this.files()];

    for (const f of Array.from(list)) {
      if (!this.isAccepted(f)) {
        errors.push(`نوع الملف غير مدعوم: ${f.name}`);
        continue;
      }
      if (f.size > this.maxSizeMb() * 1024 * 1024) {
        errors.push(`الملف أكبر من ${this.maxSizeMb()}MB: ${f.name}`);
        continue;
      }
      if (
        next.some(
          (x) => x.name === f.name && x.size === f.size && x.lastModified === f.lastModified,
        )
      )
        continue;
      if (next.length >= this.maxFiles()) {
        errors.push(`الحد الأقصى ${this.maxFiles()} ملفات`);
        break;
      }
      next.push(f);
    }

    this.error.set(
      errors.length ? errors[0] + (errors.length > 1 ? ` (+${errors.length - 1} أخرى)` : '') : null,
    );

    if (next.length !== this.files().length) {
      this.files.set(next);
      this.onChange(next);
    }
    this.onTouched();
  }

  private isAccepted(f: File): boolean {
    const rules = this.accept()
      .split(',')
      .map((r) => r.trim().toLowerCase())
      .filter(Boolean);
    if (!rules.length) return true;
    const name = f.name.toLowerCase();
    const type = f.type.toLowerCase();
    return rules.some((r) =>
      r.startsWith('.')
        ? name.endsWith(r)
        : r.endsWith('/*')
          ? type.startsWith(r.slice(0, -1))
          : type === r,
    );
  }
}
