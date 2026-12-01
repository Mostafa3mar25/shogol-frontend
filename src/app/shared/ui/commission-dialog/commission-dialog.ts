import { Component, computed, effect, input, model, output, signal } from '@angular/core';
import { Modal } from '../modal/modal';

@Component({
  selector: 'sg-commission-dialog',
  imports: [Modal],
  template: `
    <sg-modal [(open)]="open" label="اتفاقية العمولة" [width]="520">
      <h2 class="h6 fw-bold mb-3">اتفاقية العمولة</h2>

      <div class="sg-oath text-center mb-3">
        <div class="fw-bold mb-1">بسم الله الرحمن الرحيم</div>
        <p class="small mb-0">
          وأوفوا بعهد الله إذا عاهدتم ولا تنقضوا الأيمان بعد توكيدها وقد جعلتم الله عليكم كفيلا إن
          الله يعلم ما تفعلون
        </p>
      </div>

      <div class="form-check mb-2">
        <input
          #c1
          id="cm-rate"
          type="checkbox"
          class="form-check-input"
          [checked]="agreedRate()"
          (change)="agreedRate.set(c1.checked)"
        />
        <label class="form-check-label small" for="cm-rate">
          أتعهد وأقسم بالله أنا المعلن أن أدفع عمولة الموقع وهي
          <strong>{{ rate() ?? '..........' }}</strong>
        </label>
      </div>

      <div class="form-check mb-4">
        <input
          #c2
          id="cm-days"
          type="checkbox"
          class="form-check-input"
          [checked]="agreedDays()"
          (change)="agreedDays.set(c2.checked)"
        />
        <label class="form-check-label small" for="cm-days">
          كما أتعهد بدفع العمولة خلال 10 أيام من استلام الطلب
        </label>
      </div>

      <button type="button" class="btn btn-primary w-100" [disabled]="!ready()" (click)="accept()">
        تم
      </button>
    </sg-modal>
  `,
  styles: `
    .sg-oath {
      background: var(--sg-bg);
      border-radius: 0.6rem;
      padding: 1rem;
    }
  `,
})
export class CommissionDialog {
  readonly open = model(false);
  readonly rate = input<string | null>(null);
  readonly accepted = output<void>();

  protected readonly agreedRate = signal(false);
  protected readonly agreedDays = signal(false);
  protected readonly ready = computed(() => this.agreedRate() && this.agreedDays());

  constructor() {
    // أي إغلاق (Esc أو الخلفية أو ×) يمسح الموافقة، فلازم تتجدد كل مرة
    effect(() => {
      if (!this.open()) {
        this.agreedRate.set(false);
        this.agreedDays.set(false);
      }
    });
  }

  protected accept(): void {
    if (!this.ready()) return;
    this.open.set(false);
    this.accepted.emit();
  }
}
