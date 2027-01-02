import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/auth/auth-service';
import { COMMISSION_RATE } from '../../../core/config/commission';
import { AdUpdate } from '../../../core/models/ad.model';
import { AdsService } from '../../../core/services/ads-service';
import { CommissionDialog } from '../../../shared/ui/commission-dialog/commission-dialog';
import { FormPage } from '../../../shared/ui/form-page/form-page';
import { AdForm } from '../components/ad-form/ad-form';

@Component({
  selector: 'sg-ad-create',
  imports: [FormPage, CommissionDialog, AdForm],
  templateUrl: './ad-create.html',
})
export class AdCreate {
  private readonly router = inject(Router);
  private readonly service = inject(AdsService);
  private readonly auth = inject(AuthService);

  protected readonly rate = COMMISSION_RATE;
  protected readonly commissionOpen = signal(false);
  protected readonly publishing = signal(false);
  protected readonly serverError = signal<string | null>(null);

  /** القيمة اللي مستنية موافقة العمولة (مش بتتعرض في الـ Template، فمش محتاجة signal) */
  private pending: AdUpdate | null = null;

  /** الخطوة 1: الفورم صالح، اطلب الموافقة على العمولة */
  protected review(value: AdUpdate): void {
    this.pending = value;
    this.commissionOpen.set(true);
  }

  /** الخطوة 2: بعد الموافقة نبعت الإعلان فعلاً */
  protected async publish(): Promise<void> {
    const user = this.auth.user();
    const ad = this.pending;
    if (!user || !ad || this.publishing()) return;

    this.publishing.set(true);
    this.serverError.set(null);
    try {
      await this.service.create(ad, user);
      await this.router.navigate(['/ads']); // الإعلان الجديد بيظهر أول القائمة
    } catch {
      this.serverError.set('تعذر نشر الإعلان، حاول مرة أخرى');
    } finally {
      this.publishing.set(false);
    }
  }
}
