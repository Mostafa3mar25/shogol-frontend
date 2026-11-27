import { Component, ElementRef, effect, input, model, viewChild } from '@angular/core';

@Component({
  selector: 'sg-modal',
  template: `
    <dialog
      #dlg
      class="sg-dialog"
      [attr.aria-label]="label()"
      (close)="open.set(false)"
      (click)="onBackdrop($event, dlg)"
    >
      <button
        type="button"
        class="btn-close sg-x"
        aria-label="إغلاق"
        (click)="open.set(false)"
      ></button>
      <div class="sg-dialog-body"><ng-content /></div>
    </dialog>
  `,
  styles: `
    .sg-dialog {
      width: min(92vw, 420px);
      padding: 0;
      border: 0;
      border-radius: 1rem;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
    }
    .sg-dialog::backdrop {
      background: rgba(2, 56, 90, 0.55);
    }
    .sg-dialog-body {
      padding: 2rem 1.5rem 1.5rem;
    }
    .sg-x {
      position: absolute;
      top: 0.9rem;
      inset-inline-end: 0.9rem;
    }
  `,
})
export class Modal {
  /** two-way: [(open)] */
  readonly open = model(false);
  readonly label = input.required<string>();

  private readonly dlg = viewChild<ElementRef<HTMLDialogElement>>('dlg');

  constructor() {
    effect(() => {
      const el = this.dlg()?.nativeElement;
      // على السيرفر (SSR) أو قبل ما العنصر يتعمل، showModal مش موجودة
      if (!el || typeof el.showModal !== 'function') return;

      if (this.open() && !el.open) el.showModal();
      else if (!this.open() && el.open) el.close();
    });
  }

  protected onBackdrop(e: MouseEvent, dlg: HTMLDialogElement): void {
    if (e.target === dlg) this.open.set(false); // ضغط على الخلفية مش على المحتوى
  }
}
