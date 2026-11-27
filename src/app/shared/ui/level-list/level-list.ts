import { Component, input } from '@angular/core';
import { Level } from '../level/level';

export interface LevelItem {
  id: number;
  title: string;
  level: number;
}

@Component({
  selector: 'sg-level-list',
  imports: [Level],
  template: `
    <ul class="list-unstyled mb-0 d-grid gap-2">
      @for (i of items(); track i.id) {
        <li class="d-flex align-items-center justify-content-between gap-2 small">
          <span>{{ i.title }}</span>
          <sg-level [value]="i.level" [label]="i.title" />
        </li>
      }
    </ul>
  `,
})
export class LevelList {
  readonly items = input.required<LevelItem[]>();
}
