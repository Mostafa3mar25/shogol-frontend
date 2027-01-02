import { Component, computed, inject, input, resource, signal, viewChild } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth-service';
import { ToastService } from '../../../core/services/toast-service';
import { EmptyState } from '../../../shared/ui/empty-state/empty-state';
import { FormPage } from '../../../shared/ui/form-page/form-page';
import { HasUnsavedChanges } from '../../../shared/utils/unsaved-changes.guard';
import { RequestForm, RequestFormInitial } from '../components/request-form/request-form';
import { RequestUpdate } from '../request.model';
import { RequestsService } from '../requests-service';

@Component({
  selector: 'sg-request-edit',
  imports: [RouterLink, EmptyState, FormPage, RequestForm],
  templateUrl: './request-edit.html',
})
export class RequestEdit implements HasUnsavedChanges {
  private readonly service = inject(RequestsService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  /** من الـ URL: /requests/:id/edit */
  readonly id = input.required<string>();

  protected readonly request = resource({
    params: () => Number(this.id()),
    loader: ({ params }) => this.service.getById(params),
  });
  protected readonly data = computed(() => this.request.value() ?? null);

  /** مين يقدر يعدّل؟ (الـ Service بيتحقق تاني، ده لراحة المستخدم بس) */
  protected readonly access = computed<'ok' | 'forbidden' | 'locked'>(() => {
    const d = this.data();
    if (!d || d.owner.id !== this.auth.user()?.id) return 'forbidden';
    return d.status === 'in_progress' || d.status === 'completed' ? 'locked' : 'ok';
  });

  protected readonly initial = computed<RequestFormInitial | null>(() => {
    const d = this.data();
    return d ? { title: d.title, details: d.description } : null;
  });

  protected readonly saving = signal(false);
  protected readonly serverError = signal<string | null>(null);

  private readonly form = viewChild(RequestForm);

  /** للـ Guard (unsavedChangesGuard) */
  hasUnsavedChanges(): boolean {
    return this.form()?.dirty() ?? false;
  }

  protected async save(value: RequestUpdate): Promise<void> {
    const d = this.data();
    const user = this.auth.user();
    if (!d || !user || this.saving()) return;

    this.saving.set(true);
    this.serverError.set(null);
    try {
      await this.service.update(d.id, value, user.id);
      this.form()?.markSaved(); // عشان الـ Guard ما يسألش "تعديلات غير محفوظة"
      this.toast.success('تم حفظ التعديلات');
      // replaceUrl: صفحة التعديل ما تفضلش في سجل الرجوع
      await this.router.navigate(['/requests', d.id], { replaceUrl: true });
    } catch {
      this.serverError.set('تعذر حفظ التعديلات، حاول مرة أخرى');
    } finally {
      this.saving.set(false);
    }
  }
}
