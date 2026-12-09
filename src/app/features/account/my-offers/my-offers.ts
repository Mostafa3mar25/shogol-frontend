import { Component, computed, inject, input, resource, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ReportInput } from '../../../core/models/ad.model';
import { AuthService } from '../../../core/auth/auth-service';
import { ToastService } from '../../../core/services/toast-service';
import { EmptyState } from '../../../shared/ui/empty-state/empty-state';
import { Modal } from '../../../shared/ui/modal/modal';
import { ReportDialog } from '../../../shared/ui/report-dialog/report-dialog';
import { TabItem, Tabs } from '../../../shared/ui/tabs/tabs';
import { OfferForm } from '../../requests/components/offer-form/offer-form';
import { RequestCard } from '../../requests/components/request-card/request-card';
import { MyOffer, OfferInput } from '../../requests/request.model';
import { RequestsService } from '../../requests/requests-service';
import { DealCard } from '../components/deal-card/deal-card';

type Tab = 'pending' | 'in-progress' | 'completed';

@Component({
  selector: 'sg-my-offers',
  imports: [RouterLink, DealCard, EmptyState, Modal, OfferForm, ReportDialog, RequestCard, Tabs],
  templateUrl: './my-offers.html',
})
export class MyOffersPage {
  private readonly service = inject(RequestsService);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  /** من الرابط: ?tab=pending | in-progress | completed */
  readonly tab = input<string>();

  protected readonly offers = resource({
    params: () => this.auth.user()?.id,
    loader: ({ params }) => this.service.offersBy(params),
  });

  private readonly all = computed(() => this.offers.value() ?? []);

  /** عروض لسه مستنية رد العميل (والطلب مفتوح أو متوقف) */
  protected readonly pending = computed(() =>
    this.all().filter(
      (m) =>
        m.offer.status === 'pending' &&
        (m.requestStatus === 'open' || m.requestStatus === 'stopped'),
    ),
  );
  protected readonly inProgress = computed(() =>
    this.all().filter((m) => m.offer.status === 'accepted' && m.requestStatus === 'in_progress'),
  );
  protected readonly completed = computed(() =>
    this.all().filter((m) => m.offer.status === 'accepted' && m.requestStatus === 'completed'),
  );

  protected readonly active = computed<Tab>(() => {
    const t = this.tab();
    return t === 'in-progress' || t === 'completed' ? t : 'pending';
  });

  protected readonly tabs = computed<TabItem[]>(() => [
    { key: 'pending', label: 'بانتظار الموافقة', count: this.pending().length },
    { key: 'in-progress', label: 'قيد التنفيذ', count: this.inProgress().length },
    { key: 'completed', label: 'المكتملة', count: this.completed().length },
  ]);

  protected readonly editing = signal<MyOffer | null>(null);
  protected readonly reporting = signal<MyOffer | null>(null);
  protected readonly busy = signal(false);

  protected readonly dealReasons = [
    'عدم الالتزام بالدفع',
    'سلوك غير لائق من العميل',
    'تغيير الاتفاق بعد القبول',
    'سبب آخر',
  ];

  protected initial(m: MyOffer): OfferInput {
    return { price: m.offer.price, durationDays: m.offer.durationDays, message: m.offer.message };
  }

  protected save(m: MyOffer, input: OfferInput): Promise<void> {
    return this.run(
      () => this.service.updateOffer(m.request.id, m.offer.id, input),
      'تم حفظ تعديلات عرضك',
      () => this.editing.set(null),
    );
  }

  protected sendReport(m: MyOffer, report: ReportInput): Promise<void> {
    return this.run(
      () => this.service.report(m.request.id, report),
      'تم إرسال بلاغك، شكراً لك',
      () => this.reporting.set(null),
    );
  }

  /** نفّذ، وبعدها (لو نجح) نظّف وأعد التحميل واعرض النجاح. ولو فشل اعرض الخطأ وسيب الحالة زي ما هي */
  private async run(
    fn: () => Promise<unknown>,
    success: string,
    onDone: () => void,
  ): Promise<void> {
    if (this.busy()) return;
    this.busy.set(true);
    try {
      await fn();
      onDone();
      this.offers.reload();
      this.toast.success(success);
    } catch {
      this.toast.error('تعذر تنفيذ العملية، حاول مرة أخرى');
    } finally {
      this.busy.set(false);
    }
  }
}
