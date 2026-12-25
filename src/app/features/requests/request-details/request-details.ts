import { DOCUMENT } from '@angular/common';
import { Component, computed, effect, inject, input, resource, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth-service';
import { TimeAgo } from '../../../shared/pipes/time-ago';
import { EmptyState } from '../../../shared/ui/empty-state/empty-state';
import { Flag } from '../../../shared/ui/flag/flag';
import { OfferCard } from '../components/offer-card/offer-card';
import { OfferForm } from '../components/offer-form/offer-form';
import { OfferInput, RequestDetail, RequestStatus } from '../request.model';
import { RequestsService } from '../requests-service';

import { PageTitle } from '../../../core/page-title';

@Component({
  selector: 'sg-request-details',
  imports: [RouterLink, EmptyState, Flag, TimeAgo, OfferCard, OfferForm],
  templateUrl: './request-details.html',
})
export class RequestDetailsPage {
  private readonly service = inject(RequestsService);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly doc = inject(DOCUMENT);
  private readonly pageTitle = inject(PageTitle);

  /** من الـ URL: /requests/:id (بفضل withComponentInputBinding)، وبيجي كنص */
  readonly id = input.required<string>();

  constructor() {
    // عنوان التبويب = عنوان الطلب (بعد ما يتحمّل)
    effect(() => {
      const title = this.data()?.title;
      if (title) this.pageTitle.set(title);
    });
  }

  protected readonly request = resource({
    params: () => Number(this.id()),
    loader: ({ params }) => this.service.getById(params),
  });

  protected readonly data = computed(() => this.request.value() ?? null);

  protected readonly viewer = computed<'guest' | 'owner' | 'other'>(() => {
    const user = this.auth.user();
    if (!user) return 'guest';
    return this.data()?.owner.id === user.id ? 'owner' : 'other';
  });

  protected readonly busy = signal(false);
  protected readonly confirmingDelete = signal(false);
  /** رقم العرض اللي بيتنفذ عليه قبول أو رفض دلوقتي (عشان بس كارته يبان مشغول) */
  protected readonly actingOffer = signal<number | null>(null);

  protected readonly loginParams = computed(() => ({ returnUrl: `/requests/${this.id()}` }));

  protected readonly meId = computed(() => this.auth.user()?.id ?? null);

  /** عرضي أنا على الطلب ده (لو قدمت) */
  protected readonly myOffer = computed(() => {
    const id = this.meId();
    return id === null ? null : (this.data()?.offers.find((o) => o.freelancerId === id) ?? null);
  });

  protected readonly statusLabel: Record<RequestStatus, string> = {
    open: 'مفتوح',
    stopped: 'متوقف',
    in_progress: 'قيد التنفيذ',
    completed: 'مكتمل',
  };
  protected readonly statusClass: Record<RequestStatus, string> = {
    open: 'bg-success-subtle text-success',
    stopped: 'bg-warning-subtle text-warning-emphasis',
    in_progress: 'bg-primary-subtle text-primary',
    completed: 'bg-secondary-subtle text-secondary',
  };
  /** روابط المشاركة (encodeURIComponent عشان أي رموز في العنوان ما تكسرش الرابط) */
  protected readonly shareLinks = computed(() => {
    const url = encodeURIComponent(this.doc.location.href);
    const text = encodeURIComponent(this.data()?.title ?? '');
    return [
      {
        icon: 'bi-facebook',
        label: 'فيسبوك',
        href: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
      },
      {
        icon: 'bi-twitter-x',
        label: 'إكس',
        href: `https://twitter.com/intent/tweet?url=${url}&text=${text}`,
      },
      {
        icon: 'bi-linkedin',
        label: 'لينكدإن',
        href: `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
      },
      { icon: 'bi-whatsapp', label: 'واتساب', href: `https://wa.me/?text=${text}%20${url}` },
    ];
  });

  /** أي تعديل: اقفل الأزرار، نفّذ، وبعدين أعد تحميل الصفحة بالبيانات الجديدة */
  private async act(fn: () => Promise<unknown>): Promise<void> {
    if (this.busy()) return;
    this.busy.set(true);
    try {
      await fn();
      this.request.reload();
    } finally {
      this.busy.set(false);
    }
  }

  protected toggleStop(d: RequestDetail): void {
    void this.act(() => this.service.setStatus(d.id, d.status === 'open' ? 'stopped' : 'open'));
  }

  protected async decide(offerId: number, status: 'accepted' | 'rejected'): Promise<void> {
    const d = this.data();
    if (!d || this.busy()) return;

    this.actingOffer.set(offerId);
    try {
      await this.act(() => this.service.setOfferStatus(d.id, offerId, status));
    } finally {
      this.actingOffer.set(null);
    }
  }

  protected addOffer(offer: OfferInput): void {
    const d = this.data();
    const user = this.auth.user();
    if (d && user) void this.act(() => this.service.addOffer(d.id, offer, user));
  }

  protected async remove(d: RequestDetail): Promise<void> {
    if (this.busy()) return;
    this.busy.set(true);
    try {
      await this.service.remove(d.id);
      await this.router.navigate(['/requests']);
    } finally {
      this.busy.set(false);
    }
  }
}
