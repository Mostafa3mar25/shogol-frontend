import { Component, input } from '@angular/core';

@Component({
  selector: 'sg-avatar',
  template: `
    <span class="sg-avatar" [style.width.px]="size()" [style.height.px]="size()"
          [style.font-size.px]="size() * 0.55">
      @if (src(); as s) {
        <img [src]="s" [alt]="alt()">
      } @else {
        <i class="bi bi-person-fill" aria-hidden="true"></i>
      }
      @if (online()) {
        <span class="sg-online"><span class="visually-hidden">متصل الآن</span></span>
      }
      <ng-content />
    </span>
  `,
  styles: `
    :host { display: inline-block; }
    .sg-avatar {
      position: relative; display: flex; align-items: center; justify-content: center;
      background: #e9edf1; color: var(--sg-muted);
      border: 1px solid var(--sg-border); border-radius: .6rem;
    }
    .sg-avatar img { width: 100%; height: 100%; object-fit: cover; border-radius: .6rem; }
    .sg-online {
      position: absolute; bottom: -4px; inset-inline-start: -4px;
      width: 14px; height: 14px; border-radius: 50%;
      background: #2fb344; border: 2px solid #fff;
    }
  `,
})
export class Avatar {
  readonly src = input<string | undefined>();
  readonly size = input(48);
  readonly online = input(false);
  readonly alt = input('');
}