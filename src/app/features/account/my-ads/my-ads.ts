import { Component, computed, inject, input, resource, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth-service';
import { MyAd } from '../../../core/models/ad.model';
import { AdsService } from '../../../core/services/ads-service';
import { ToastService } from '../../../core/services/toast-service';
import { AdCard } from '../../../shared/ui/ad-card/ad-card';
import { EmptyState } from '../../../shared/ui/empty-state/empty-state';
import { TabItem, Tabs } from '../../../shared/ui/tabs/tabs';
import { DealCard } from '../components/deal-card/deal-card';

type Tab = 'ads' | 'in-progress' | 'completed';

@Component({
  selector: 'sg-my-ads',
  imports: [RouterLink, AdCard, DealCard, EmptyState, Tabs],
  templateUrl: './my-ads.html',
})
export class MyAdsPage {
  private readonly service = inject(AdsService);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  /** من الرابط: ?tab=ads | in-progress | completed */
  readonly tab = input<string>();

  // إعلاناتي + الطلبات الجاية منها: بيتجلبوا مع بعض
  protected readonly data = resource({
    params: () => this.auth.user()?.id,
    loader: async ({ params }) => {
      const [ads, orders] = await Promise.all([
        this.service.mine(params),
        this.service.orders(params),
      ]);
      return { ads, orders };
    },
  });

  protected readonly ads = computed(() => this.data.value()?.ads ?? []);
  private readonly orders = computed(() => this.data.value()?.orders ?? []);
  protected readonly inProgress = computed(() =>
    this.orders().filter((o) => o.status === 'in_progress'),
  );
  protected readonly completed = computed(() =>
    this.orders().filter((o) => o.status === 'completed'),
  );

  protected readonly active = computed<Tab>(() => {
    const t = this.tab();
    return t === 'in-progress' || t === 'completed' ? t : 'ads';
  });

  protected readonly tabs = computed<TabItem[]>(() => [
    { key: 'ads', label: 'إعلانات', count: this.ads().length },
    { key: 'in-progress', label: 'قيد التنفيذ', count: this.inProgress().length },
    { key: 'completed', label: 'المكتملة', count: this.completed().length },
  ]);

  protected readonly deleting = signal<number | null>(null);
  protected readonly busy = signal(false);

  protected toggleStop(a: MyAd): Promise<void> {
    const stopping = a.status === 'active';
    return this.run(
      () => this.service.setStatus(a.id, stopping ? 'stopped' : 'active'),
      stopping ? 'تم إيقاف الإعلان، ولن يظهر للزوار' : 'تم استئناف الإعلان',
    );
  }

  protected remove(a: MyAd): Promise<void> {
    return this.run(() => this.service.remove(a.id), 'تم حذف الإعلان');
  }

  private async run(fn: () => Promise<unknown>, success: string): Promise<void> {
    if (this.busy()) return;
    this.busy.set(true);
    try {
      await fn();
      this.deleting.set(null);
      this.data.reload();
      this.toast.success(success);
    } catch {
      this.toast.error('تعذر تنفيذ العملية، حاول مرة أخرى');
    } finally {
      this.busy.set(false);
    }
  }
}
