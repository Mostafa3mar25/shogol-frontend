import { Component, input, output, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdComment } from '../../../../core/models/ad.model';
import { TimeAgo } from '../../../../shared/pipes/time-ago';
import { Avatar } from '../../../../shared/ui/avatar/avatar';
import { Rating } from '../../../../shared/ui/rating/rating';

@Component({
  selector: 'sg-ad-comment',
  imports: [ReactiveFormsModule, Avatar, Rating, TimeAgo],
  template: `
    <article class="sg-card p-3 mb-3">
      <div class="d-flex justify-content-between align-items-start gap-2">
        <div class="d-flex gap-2">
          <sg-avatar [size]="40" />
          <div>
            <div class="small fw-bold">{{ comment().authorName }}</div>
            <div class="small text-secondary">{{ comment().headline }}</div>
          </div>
        </div>
        @if (comment().reviews > 0) {
          <sg-rating [value]="comment().rating" [count]="comment().reviews" />
        }
      </div>

      <p class="small my-2">{{ comment().text }}</p>
      <div class="d-flex align-items-center gap-3 small text-secondary">
        <span><i class="bi bi-calendar3 me-1"></i>{{ comment().createdAt | timeAgo }}</span>
        @if (canReply()) {
          <button
            type="button"
            class="btn btn-link btn-sm p-0"
            [attr.aria-expanded]="replying()"
            (click)="replying.set(!replying())"
          >
            رد
          </button>
        }
      </div>

      @if (comment().replies.length) {
        <div class="sg-thread mt-3 d-grid gap-3">
          @for (r of comment().replies; track r.id) {
            <div>
              <div class="small fw-bold">
                {{ r.authorName }}
                @if (r.byOwner) {
                  <span class="badge bg-primary-subtle text-primary ms-1">صاحب الإعلان</span>
                }
              </div>
              <div class="small text-secondary">{{ r.headline }}</div>
              <p class="small my-1">{{ r.text }}</p>
              <div class="small text-secondary">
                <i class="bi bi-calendar3 me-1"></i>{{ r.createdAt | timeAgo }}
              </div>
            </div>
          }
        </div>
      }

      @if (replying()) {
        <div class="input-group mt-3">
          <input
            class="form-control"
            [formControl]="text"
            placeholder="اكتب ردك هنا"
            aria-label="الرد على التعليق"
            (keydown.enter)="send()"
          />
          <button
            type="button"
            class="btn btn-primary"
            [disabled]="text.invalid || busy()"
            (click)="send()"
          >
            إرسال
          </button>
        </div>
      }
    </article>
  `,
  styles: `
    .sg-thread {
      padding-inline-start: 1rem;
      border-inline-start: 3px solid var(--sg-teal);
    }
  `,
})
export class AdCommentCard {
  readonly comment = input.required<AdComment>();
  readonly canReply = input(false);
  readonly busy = input(false);
  readonly replied = output<string>();

  protected readonly replying = signal(false);
  protected readonly text = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.pattern(/\S/), Validators.maxLength(500)],
  });

  protected send(): void {
    if (this.text.invalid || this.busy()) return;
    this.replied.emit(this.text.value.trim());
    this.text.reset();
    this.replying.set(false);
  }
}
