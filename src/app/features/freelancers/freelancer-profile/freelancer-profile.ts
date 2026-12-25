import { DOCUMENT } from '@angular/common';
import { Component, computed, effect, inject, input, resource, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth-service';
import { SKILL_BY_ID } from '../../../core/data/skills';
import { TimeAgo } from '../../../shared/pipes/time-ago';
import { AdCard } from '../../../shared/ui/ad-card/ad-card';
import { Carousel } from '../../../shared/ui/carousel/carousel';
import { EmptyState } from '../../../shared/ui/empty-state/empty-state';
import { Flag } from '../../../shared/ui/flag/flag';
import { Level } from '../../../shared/ui/level/level';
import { Pagination } from '../../../shared/ui/pagination/pagination';
import { Rating } from '../../../shared/ui/rating/rating';
import { HireDialog } from '../components/hire-dialog/hire-dialog';
import { QrDialog } from '../components/qr-dialog/qr-dialog';
import { ReviewCard } from '../components/review-card/review-card';
import { HireRequest } from '../freelancer.model';
import { FreelancersService } from '../freelancers-service';
import { Avatar } from '../../../shared/ui/avatar/avatar';

import { ToastService } from '../../../core/services/toast-service';
import { MessagesService } from '../../../core/services/messages-service';
import { PageTitle } from '../../../core/page-title';

@Component({
  selector: 'sg-freelancer-profile',
  imports: [
    RouterLink,
    TimeAgo,
    AdCard,
    Carousel,
    EmptyState,
    Flag,
    Level,
    Pagination,
    Rating,
    HireDialog,
    QrDialog,
    ReviewCard,
    Avatar,
  ],
  templateUrl: './freelancer-profile.html',
  styleUrl: './freelancer-profile.scss',
})
export class FreelancerProfilePage {
  private readonly service = inject(FreelancersService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly doc = inject(DOCUMENT);
  private readonly toast = inject(ToastService);
  private readonly messages = inject(MessagesService);
  private readonly pageTitle = inject(PageTitle);

  /** من الـ URL: /freelancers/:id (بيجي كنص) */
  readonly id = input.required<string>();

  protected readonly profile = resource({
    params: () => Number(this.id()),
    loader: ({ params }) => this.service.getById(params),
  });
  protected readonly data = computed(() => this.profile.value() ?? null);

  protected readonly viewer = computed<'guest' | 'owner' | 'other'>(() => {
    const user = this.auth.user();
    if (!user) return 'guest';
    return this.data()?.id === user.id ? 'owner' : 'other';
  });

  /** قرار الخصوصية: بيانات التواصل للمسجّلين بس. غيّر الشرط هنا لو العميل عايزها علنية */
  protected readonly canSeeContact = computed(() => this.viewer() !== 'guest');

  protected readonly loginParams = computed(() => ({ returnUrl: `/freelancers/${this.id()}` }));
  protected readonly profileUrl = computed(
    () => `${this.doc.location.origin}/freelancers/${this.id()}`,
  );

  // ---- حالات الواجهة ----
  protected readonly menuOpen = signal(false);
  protected readonly qrOpen = signal(false);
  protected readonly hireOpen = signal(false);
  protected readonly hiring = signal(false);
  protected readonly copied = signal(false);

  // ---- ترقيم الآراء (في المتصفح) ----
  protected readonly reviewPage = signal(1);
  protected readonly reviewsPerPage = 2;
  protected readonly pagedComments = computed(() => {
    const all = this.data()?.comments ?? [];
    const start = (this.reviewPage() - 1) * this.reviewsPerPage;
    return all.slice(start, start + this.reviewsPerPage);
  });

  // ---- بيانات جاهزة للعرض ----
  protected readonly statItems = computed(() => {
    const p = this.data();
    if (!p) return [];
    return [
      { icon: 'bi-star-fill', label: 'التقييمات', value: `${p.rating} (${p.reviews})` },
      {
        icon: 'bi-check-circle-fill',
        label: 'الأشغال المنجزة',
        value: String(p.stats.completedJobs),
      },
      {
        icon: 'bi-chat-square-text-fill',
        label: 'الرد على الطلبات',
        value: String(p.stats.responses),
      },
      { icon: 'bi-people-fill', label: 'عدد العملاء', value: String(p.stats.clients) },
    ];
  });

  protected readonly skills = computed(() =>
    (this.data()?.skillIds ?? [])
      .map((id) => SKILL_BY_ID.get(id)?.name)
      .filter((name): name is string => !!name),
  );

  protected readonly phoneDigits = computed(() => (this.data()?.phone ?? '').replace(/\D/g, ''));

  constructor() {
    effect(() => {
      const d = this.data();
      if (d) this.pageTitle.set(`${d.name} - ${d.headline}`);
    });
  }

  // ---- أفعال ----
  protected hire(): void {
    if (this.viewer() === 'guest') {
      this.router.navigate(['/auth/login'], { queryParams: this.loginParams() });
      return;
    }
    this.hireOpen.set(true);
  }

  protected async sendHire(request: HireRequest): Promise<void> {
    const d = this.data();
    if (!d || this.hiring()) return;

    this.hiring.set(true);
    try {
      // الطلب بقى رسالة في محادثة مع المشتغل
      await this.messages.start(
        {
          key: `freelancer:${d.id}`,
          name: d.name,
          subtitle: d.headline,
          online: d.online,
          profileId: d.id,
        },
        `طلب خدمة: ${request.subject}\n\n${request.details}`,
      );
      this.hireOpen.set(false);
      this.toast.success(`تم إرسال طلبك إلى ${d.name}، وستجده في الرسائل`);
    } catch {
      this.toast.error('تعذر إرسال الطلب، حاول مرة أخرى');
    } finally {
      this.hiring.set(false);
    }
  }
  protected async share(): Promise<void> {
    const url = this.profileUrl();
    try {
      if (typeof navigator.share === 'function') {
        await navigator.share({ title: this.data()?.name ?? 'شغل', url });
      } else {
        await navigator.clipboard.writeText(url);
        this.copied.set(true);
        setTimeout(() => this.copied.set(false), 2000);
      }
    } catch {
      // المستخدم ألغى نافذة المشاركة (مش خطأ)
    }
  }
}
