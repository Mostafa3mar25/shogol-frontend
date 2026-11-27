import { DOCUMENT } from '@angular/common';
import { Component, inject, input, model, resource } from '@angular/core';
import { toDataURL } from 'qrcode';
import { Modal } from '../../../../shared/ui/modal/modal';

@Component({
  selector: 'sg-qr-dialog',
  imports: [Modal],
  template: `
    <sg-modal [(open)]="open" label="رمز QR للملف الشخصي">
      <div class="text-center">
        <div class="sg-qr mx-auto mb-3">
          @if (qr.value(); as src) {
            <img [src]="src" alt="رمز QR لرابط الملف الشخصي" width="240" height="240">
          } @else if (qr.error()) {
            <span class="small text-danger">تعذر إنشاء الرمز</span>
          } @else {
            <div class="spinner-border text-primary" role="status"></div>
          }
        </div>

        <div class="fw-bold">{{ name() }}</div>
        <div class="small text-secondary mb-3">{{ headline() }}</div>

        <div class="d-flex gap-2 mb-2">
          <button type="button" class="btn btn-secondary flex-fill btn-sm" (click)="download(400, 'normal')">
            تحميل كصورة Normal
          </button>
          <button type="button" class="btn btn-secondary flex-fill btn-sm" (click)="download(1200, 'large')">
            تحميل كصورة Large
          </button>
        </div>
        <button type="button" class="btn btn-primary w-100" [disabled]="!qr.value()" (click)="print()">
          طباعة
        </button>
      </div>
    </sg-modal>
  `,
  styles: `
    .sg-qr {
      width: 260px; height: 260px; display: flex; align-items: center; justify-content: center;
      border: 1px solid var(--sg-border); border-radius: .75rem;
    }
  `,
})
export class QrDialog {
  private readonly doc = inject(DOCUMENT);

  readonly open = model(false);
  readonly url = input.required<string>();
  readonly name = input.required<string>();
  readonly headline = input('');

  // params = undefined يعني "ما تعملش حاجة" (النافذة مقفولة)
  protected readonly qr = resource({
    params: () => (this.open() ? this.url() : undefined),
    loader: ({ params }) => toDataURL(params, { width: 480, margin: 1, errorCorrectionLevel: 'M' }),
  });

  protected async download(width: number, kind: 'normal' | 'large'): Promise<void> {
    const src = await toDataURL(this.url(), { width, margin: 2, errorCorrectionLevel: 'M' });
    const a = this.doc.createElement('a');
    a.href = src;
    a.download = `shogol-qr-${kind}.png`;
    a.click();
  }

  protected print(): void {
    const src = this.qr.value();
    const win = this.doc.defaultView?.open('', '_blank', 'width=480,height=640');
    if (!src || !win) return; // مفيش صورة، أو المتصفح منع النافذة

    const d = win.document;
    d.documentElement.dir = 'rtl';
    d.title = this.name();
    d.body.style.cssText = 'font-family: sans-serif; text-align: center; padding: 32px';

    const img = d.createElement('img');
    img.style.width = '320px';
    const title = d.createElement('h2');
    title.textContent = this.name(); // textContent مش innerHTML: أي رموز في الاسم ما بتتنفذش
    const sub = d.createElement('p');
    sub.textContent = this.headline();
    d.body.append(img, title, sub);

    img.onload = () => { win.focus(); win.print(); };
    img.src = src; // آخر خطوة، بعد ما حطينا onload
  }
}