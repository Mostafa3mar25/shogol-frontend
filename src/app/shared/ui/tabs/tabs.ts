import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

export interface TabItem {
  key: string;
  label: string;
  count?: number;
}

@Component({
  selector: 'sg-tabs',
  imports: [RouterLink],
  template: `
    <nav class="sg-tabs" [attr.aria-label]="label()">
      @for (t of tabs(); track t.key) {
        <a
          class="sg-tab"
          [routerLink]="[]"
          [queryParams]="{ tab: t.key }"
          [class.active]="t.key === active()"
          [attr.aria-current]="t.key === active() ? 'page' : null"
        >
          {{ t.label }}
          @if (t.count !== undefined) {
            <span class="sg-count">{{ t.count }}</span>
          }
        </a>
      }
    </nav>
  `,
  styles: `
    .sg-tabs {
      display: flex;
      gap: 1.5rem;
      overflow-x: auto;
      border-bottom: 1px solid var(--sg-border);
    }
    .sg-tab {
      margin-bottom: -1px;
      padding: 0.6rem 0.1rem;
      font-weight: 600;
      white-space: nowrap;
      color: #555;
      text-decoration: none;
      border-bottom: 3px solid transparent;
    }
    .sg-tab:hover {
      color: var(--sg-navy);
    }
    .sg-tab.active {
      color: var(--sg-teal);
      border-bottom-color: var(--sg-teal);
    }
    .sg-count {
      margin-inline-start: 0.35rem;
      padding: 0.05rem 0.45rem;
      font-size: 0.75rem;
      border-radius: 999px;
      background: var(--sg-bg);
      color: var(--sg-muted);
    }
    .active .sg-count {
      background: rgba(30, 170, 173, 0.12);
      color: var(--sg-teal);
    }
  `,
})
export class Tabs {
  readonly tabs = input.required<TabItem[]>();
  readonly active = input.required<string>();
  readonly label = input.required<string>();
}
