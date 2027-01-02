import { Component, computed, inject, input, resource, signal, viewChild } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth-service';
import { AdUpdate } from '../../../core/models/ad.model';
import { AdsService } from '../../../core/services/ads-service';
import { ToastService } from '../../../core/services/toast-service';
import { EmptyState } from '../../../shared/ui/empty-state/empty-state';
import { FormPage } from '../../../shared/ui/form-page/form-page';
import { HasUnsavedChanges } from '../../../shared/utils/unsaved-changes.guard';
import { AdForm, AdFormInitial } from '../components/ad-form/ad-form';

@Component({
  selector: 'sg-ad-edit',
  imports: [RouterLink, EmptyState, FormPage, AdForm],
  templateUrl: './ad-edit.html',
})
export class AdEdit implements HasUnsavedChanges {
  private readonly service = inject(AdsService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  /** من الـ URL: /ads/:id/edit */
  readonly id = input.required<string>();

  protected readonly ad = resource({
    params: () => Number(this.id()),
    loader: ({ params }) => this.service.getById(params),
  });
  protected readonly data = computed(() => this.ad.value() ?? null);

  /** التعديل لصاحب الإعلان بس (الـ Service بيتحقق تاني) */
  protected readonly isOwner = computed(() => {
    const d = this.data();
    return !!d && d.owner.id === this.auth.user()?.id;
  });

  protected readonly initial = computed<AdFormInitial | null>(() => {
    const d = this.data();
    return d ? { title: d.title, details: d.description, price: d.price } : null;
  });

  protected readonly saving = signal(false);
  protected readonly serverError = signal<string | null>(null);

  private readonly form = viewChild(AdForm);

  hasUnsavedChanges(): boolean {
    return this.form()?.dirty() ?? false;
  }

  protected async save(value: AdUpdate): Promise<void> {
    const d = this.data();
    const user = this.auth.user();
    if (!d || !user || this.saving()) return;

    this.saving.set(true);
    this.serverError.set(null);
    try {
      await this.service.update(d.id, value, user.id);
      this.form()?.markSaved();
      this.toast.success('تم حفظ التعديلات');
      await this.router.navigate(['/ads', d.id], { replaceUrl: true });
    } catch {
      this.serverError.set('تعذر حفظ التعديلات، حاول مرة أخرى');
    } finally {
      this.saving.set(false);
    }
  }
}
