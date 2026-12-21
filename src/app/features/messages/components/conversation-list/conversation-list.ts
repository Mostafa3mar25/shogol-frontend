import { Component, computed, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Conversation } from '../../../../core/models/message.model';
import { TimeAgo } from '../../../../shared/pipes/time-ago';
import { Avatar } from '../../../../shared/ui/avatar/avatar';
import { normalizeArabic } from '../../../../shared/utils/text';

@Component({
  selector: 'sg-conversation-list',
  imports: [RouterLink, Avatar, TimeAgo],
  template: `
    <div class="sg-card">
      <div class="p-3 border-bottom">
        <div class="d-flex align-items-center gap-2 mb-3">
          <h1 class="h6 fw-bold mb-0">جميع الرسائل</h1>
          @if (totalUnread() > 0) {
            <span class="badge rounded-pill bg-primary">{{ totalUnread() }}</span>
          }
        </div>
        <div class="input-group">
          <span class="input-group-text bg-transparent"><i class="bi bi-search"></i></span>
          <input
            #q
            type="search"
            class="form-control"
            placeholder="ابحث هنا"
            aria-label="ابحث في المحادثات"
            (input)="query.set(q.value)"
          />
        </div>
      </div>

      <ul class="list-unstyled m-0 sg-scroll">
        @for (r of rows(); track r.c.id) {
          <li>
            <a
              class="sg-item d-flex gap-3 p-3"
              [routerLink]="[]"
              [queryParams]="{ c: r.c.id }"
              [class.active]="r.c.id === activeId()"
              [attr.aria-current]="r.c.id === activeId() ? 'true' : null"
            >
              <sg-avatar [size]="44" [online]="r.c.participant.online" />

              <div class="sg-body">
                <div class="d-flex justify-content-between gap-2">
                  <span class="small fw-bold text-truncate">{{ r.c.participant.name }}</span>
                  @if (r.last) {
                    <span class="small text-secondary text-nowrap">{{
                      r.last.createdAt | timeAgo
                    }}</span>
                  }
                </div>
                <div class="small text-secondary">{{ r.c.participant.subtitle }}</div>
                <div class="d-flex justify-content-between align-items-center gap-2">
                  <span class="small text-secondary sg-clamp">
                    @if (r.last?.mine) {
                      أنت:
                    }
                    {{ r.last?.text }}</span
                  >
                  @if (r.c.unread > 0) {
                    <span class="badge rounded-pill bg-primary">
                      {{ r.c.unread }}<span class="visually-hidden"> رسائل غير مقروءة</span>
                    </span>
                  }
                </div>
              </div>
            </a>
          </li>
        } @empty {
          <li class="p-4 text-center small text-secondary">لا توجد محادثات مطابقة</li>
        }
      </ul>
    </div>
  `,
  styles: `
    .sg-scroll {
      max-height: 60vh;
      overflow-y: auto;
    }
    .sg-item {
      color: inherit;
      text-decoration: none;
      border-bottom: 1px solid var(--sg-border);
      border-inline-start: 3px solid transparent;
    }
    .sg-item:hover {
      background: var(--sg-bg);
    }
    .sg-item.active {
      background: var(--sg-bg);
      border-inline-start-color: var(--sg-teal);
    }
    .sg-body {
      flex: 1;
      min-width: 0;
    }
    .sg-clamp {
      display: -webkit-box;
      -webkit-line-clamp: 2;
      line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
  `,
})
export class ConversationList {
  readonly conversations = input.required<Conversation[]>();
  readonly activeId = input<number | null>(null);

  protected readonly query = signal('');

  protected readonly totalUnread = computed(() =>
    this.conversations().reduce((n, c) => n + c.unread, 0),
  );

  protected readonly rows = computed(() => {
    const q = normalizeArabic(this.query());
    return this.conversations()
      .map((c) => ({ c, last: c.messages.at(-1) }))
      .filter(
        (r) => !q || normalizeArabic(`${r.c.participant.name} ${r.last?.text ?? ''}`).includes(q),
      );
  });
}
