import { Component, computed, inject, signal, viewChild } from '@angular/core';
import { ToastService } from '../../../core/services/toast-service';
import { EmptyState } from '../../../shared/ui/empty-state/empty-state';
import { HasUnsavedChanges } from '../../../shared/utils/unsaved-changes.guard';
import { AccountService } from '../account-service';
import { ProfileUpdate } from '../account.model';
import { ProfileForm } from '../components/profile-form/profile-form';

@Component({
  selector: 'sg-account-edit',
  imports: [EmptyState, ProfileForm],
  templateUrl: './account-edit.html',
  // تحذير المتصفح لو قفلت التبويب أو عملت Refresh وفيه تعديلات
  host: { '(window:beforeunload)': 'warnOnUnload($event)' },
})
export class AccountEditPage implements HasUnsavedChanges {
  private readonly account = inject(AccountService);
  private readonly toast = inject(ToastService);

  protected readonly me = this.account.me;
  protected readonly data = computed(() => this.me.value() ?? null);
  protected readonly saving = signal(false);

  private readonly form = viewChild(ProfileForm);

  /** للـ Guard (unsavedChangesGuard) */
  hasUnsavedChanges(): boolean {
    return this.form()?.dirty() ?? false;
  }

  warnOnUnload(e: BeforeUnloadEvent): void {
    if (this.hasUnsavedChanges()) e.preventDefault();
  }

  protected async save(update: ProfileUpdate): Promise<void> {
    if (this.saving()) return;

    this.saving.set(true);
    try {
      await this.account.updateProfile(update);
      this.form()?.markSaved();
      this.toast.success('تم حفظ التعديلات');
    } catch {
      this.toast.error('تعذر حفظ التعديلات، حاول مرة أخرى');
    } finally {
      this.saving.set(false);
    }
  }
}
