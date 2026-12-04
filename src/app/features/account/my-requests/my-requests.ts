import { Component, computed, inject, input, resource, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth-service';
import { ToastService } from '../../../core/services/toast-service';
import { EmptyState } from '../../../shared/ui/empty-state/empty-state';
import { TabItem, Tabs } from '../../../shared/ui/tabs/tabs';
import { RequestCard } from '../../requests/components/request-card/request-card';
import { MyRequest, Offer } from '../../requests/request.model';
import { RequestsService } from '../../requests/requests-service';
import { DealCard } from '../components/deal-card/deal-card';
import { DealParty } from '../account.model';

type Tab = 'open' | 'in-progress' | 'completed';
type ConfirmKind = 'delete' | 'complete';

@Component({
  selector: 'sg-my-requests',
  imports: [RouterLink, DealCard, EmptyState, RequestCard, Tabs],
  templateUrl: './my-requests.html',
})
export class MyRequestsPage {
  private readonly service = inject(RequestsService);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  /** من الرابط: ?tab=open | in-progress | completed */
  readonly tab = input<string>();

  // جلبة واحدة لكل طلبات المستخدم (params = undefined يعني مفيش مستخدم، فمفيش جلب)
  protected readonly requests = resource({
    params: () => this.auth.user()?.id,
    loader: ({ params }) => this.service.mine(params),
  });

  private readonly all = computed(() => this.requests.value() ?? []);
  protected readonly open = computed(() =>
    this.all().filter((r) => r.status === 'open' || r.status === 'stopped'),
  );
  protected readonly inProgress = computed(() =>
    this.all().filter((r) => r.status === 'in_progress'),
  );
  protected readonly completed = computed(() => this.all().filter((r) => r.status === 'completed'));

  /** القيمة بتتحقق: أي حاجة غير الصالحة بترجع لأول تبويب */
  protected readonly active = computed<Tab>(() => {
    const t = this.tab();
    return t === 'in-progress' || t === 'completed' ? t : 'open';
  });

  protected readonly tabs = computed<TabItem[]>(() => [
    { key: 'open', label: 'بانتظار العروض', count: this.open().length },
    { key: 'in-progress', label: 'قيد التنفيذ', count: this.inProgress().length },
    { key: 'completed', label: 'المكتملة', count: this.completed().length },
  ]);

  protected readonly confirm = signal<{ id: number; kind: ConfirmKind } | null>(null);
  protected readonly busy = signal(false);

  protected asking(id: number, kind: ConfirmKind): boolean {
    const c = this.confirm();
    return c?.id === id && c.kind === kind;
  }

  protected ask(id: number, kind: ConfirmKind): void {
    this.confirm.set({ id, kind });
  }

  /** بيانات المشتغل اللي اتقبل عرضه، بشكل كارت الصفقة */
  protected party(o: Offer): DealParty {
    return {
      name: o.freelancerName,
      countryCode: o.countryCode,
      headline: o.headline,
      online: false,
    };
  }

  protected toggleStop(r: MyRequest): Promise<void> {
    const stopping = r.status === 'open';
    return this.run(
      () => this.service.setStatus(r.id, stopping ? 'stopped' : 'open'),
      stopping ? 'تم إيقاف الطلب' : 'تم استئناف الطلب',
    );
  }

  protected remove(r: MyRequest): Promise<void> {
    return this.run(() => this.service.remove(r.id), 'تم حذف الطلب');
  }

  protected complete(r: MyRequest): Promise<void> {
    return this.run(() => this.service.setStatus(r.id, 'completed'), 'تم استكمال الطلب');
  }

  /** نفّذ العملية، وبعدها أعد التحميل واعرض النتيجة (نجاح أو خطأ) */
  private async run(fn: () => Promise<unknown>, success: string): Promise<void> {
    if (this.busy()) return;
    this.busy.set(true);
    try {
      await fn();
      this.confirm.set(null);
      this.requests.reload();
      this.toast.success(success);
    } catch {
      this.toast.error('تعذر تنفيذ العملية، حاول مرة أخرى');
    } finally {
      this.busy.set(false);
    }
  }
}
