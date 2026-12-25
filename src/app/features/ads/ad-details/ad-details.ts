import { DOCUMENT } from '@angular/common';
import {
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  resource,
  signal,
  viewChild,
} from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth-service';
import { AdComment, AdDetail, ReportInput } from '../../../core/models/ad.model';
import { AdsService } from '../../../core/services/ads-service';
import { TimeAgo } from '../../../shared/pipes/time-ago';
import { AdCard } from '../../../shared/ui/ad-card/ad-card';
import { Avatar } from '../../../shared/ui/avatar/avatar';
import { Carousel } from '../../../shared/ui/carousel/carousel';
import { EmptyState } from '../../../shared/ui/empty-state/empty-state';
import { Flag } from '../../../shared/ui/flag/flag';
import { Rating } from '../../../shared/ui/rating/rating';
import { AdCommentCard } from '../components/ad-comment/ad-comment';
import { ReportDialog } from '../../../shared/ui/report-dialog/report-dialog';
import { ToastService } from '@core/services/toast-service';

import { PageTitle } from '../../../core/page-title';

@Component({
  selector: 'sg-ad-details',
  imports: [
    RouterLink,
    ReactiveFormsModule,
    TimeAgo,
    AdCard,
    Avatar,
    Carousel,
    EmptyState,
    Flag,
    Rating,
    AdCommentCard,
    ReportDialog,
  ],
  templateUrl: './ad-details.html',
  styleUrl: './ad-details.scss',
})
export class AdDetailsPage {
  private readonly service = inject(AdsService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly doc = inject(DOCUMENT);
  private readonly toast = inject(ToastService);
  private readonly pageTitle = inject(PageTitle);

  /** من الـ URL: /ads/:id (بيجي كنص) */
  readonly id = input.required<string>();

  protected readonly ad = resource({
    params: () => Number(this.id()),
    loader: ({ params }) => this.service.getById(params),
  });

  protected readonly viewer = computed<'guest' | 'owner' | 'other'>(() => {
    const user = this.auth.user();
    if (!user) return 'guest';
    return this.ad.value()?.owner.id === user.id ? 'owner' : 'other';
  });

  /** الإعلان المتوقف بيظهر لصاحبه بس */
  protected readonly data = computed<AdDetail | null>(() => {
    const d = this.ad.value() ?? null;
    return d && d.status === 'stopped' && this.viewer() !== 'owner' ? null : d;
  });

  /** نفس قرار البروفايل: بيانات التواصل للمسجّلين بس */
  protected readonly canSeeContact = computed(() => this.viewer() !== 'guest');
  protected readonly phoneDigits = computed(() =>
    (this.data()?.owner.phone ?? '').replace(/\D/g, ''),
  );
  protected readonly loginParams = computed(() => ({ returnUrl: `/ads/${this.id()}` }));
  protected readonly isFavorite = computed(() => this.service.favorites().has(Number(this.id())));

  protected readonly busy = signal(false);
  protected readonly confirmingDelete = signal(false);
  protected readonly reportOpen = signal(false);
  protected readonly copied = signal(false);

  protected readonly question = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.pattern(/\S/), Validators.maxLength(500)],
  });

  private readonly askBox = viewChild<ElementRef<HTMLTextAreaElement>>('askBox');

  constructor() {
    // الإعلان اتغير (مثلاً "الإعلان التالي"): نفضّي الحقل والرسائل
    effect(() => {
      this.id();
      this.question.reset();
      this.confirmingDelete.set(false);
    });
    effect(() => {
      const title = this.data()?.title;
      if (title) this.pageTitle.set(title);
    });
  }

  private toLogin(): void {
    this.router.navigate(['/auth/login'], { queryParams: this.loginParams() });
  }

  /** أي تعديل: اقفل الأزرار، نفّذ، وأعد التحميل. بترجّع false لو فيه عملية شغالة أصلاً */
  private async act(fn: () => Promise<unknown>): Promise<boolean> {
    if (this.busy()) return false;
    this.busy.set(true);
    try {
      await fn();
      this.ad.reload();
      return true;
    } finally {
      this.busy.set(false);
    }
  }

  // ---------- أفعال الزائر ----------

  protected focusAsk(): void {
    if (this.viewer() === 'guest') return this.toLogin();
    const el = this.askBox()?.nativeElement;
    el?.scrollIntoView({ block: 'center' });
    el?.focus();
  }

  protected async ask(): Promise<void> {
    const d = this.data();
    const user = this.auth.user();
    if (!d || !user || this.question.invalid) return;

    const ok = await this.act(() =>
      this.service.addComment(d.id, this.question.value.trim(), user),
    );
    if (ok) {
      this.question.reset();
      this.toast.success('تم إرسال سؤالك إلى المعلن');
    }
  }

  protected toggleFavorite(): void {
    if (this.viewer() === 'guest') return this.toLogin();
    this.service.toggleFavorite(Number(this.id()));
  }

  protected async share(): Promise<void> {
    const url = `${this.doc.location.origin}/ads/${this.id()}`;
    try {
      if (typeof navigator.share === 'function') {
        await navigator.share({ title: this.data()?.title ?? 'شغل', url });
      } else {
        await navigator.clipboard.writeText(url);
        this.copied.set(true);
        setTimeout(() => this.copied.set(false), 2000);
      }
    } catch {
      // المستخدم ألغى نافذة المشاركة (مش خطأ)
    }
  }

  protected openReport(): void {
    if (this.viewer() === 'guest') return this.toLogin();
    this.reportOpen.set(true);
  }

  protected async sendReport(report: ReportInput): Promise<void> {
    const d = this.data();
    if (!d) return;

    const ok = await this.act(() => this.service.report(d.id, report));
    if (ok) {
      this.reportOpen.set(false);
      this.toast.success('تم إرسال بلاغك، شكراً لمساعدتك في تحسين المنصة');
    }
  }

  // ---------- أفعال المالك ----------

  protected toggleStatus(d: AdDetail): void {
    void this.act(() => this.service.setStatus(d.id, d.status === 'active' ? 'stopped' : 'active'));
  }

  protected reply(comment: AdComment, text: string): void {
    const d = this.data();
    const user = this.auth.user();
    if (d && user)
      void this.act(() =>
        this.service.addReply(d.id, comment.id, text, user, this.viewer() === 'owner'),
      );
  }

  protected async remove(d: AdDetail): Promise<void> {
    if (this.busy()) return;
    this.busy.set(true);
    try {
      await this.service.remove(d.id);
      await this.router.navigate(['/ads']);
    } finally {
      this.busy.set(false);
    }
  }
}
