import { Component, input } from '@angular/core';

@Component({
  selector: 'sg-flag',
  template: `<img [src]="'flags/' + code() + '.svg'" [alt]="code()" class="sg-flag" />`,
  styles: `
    .sg-flag {
      width: 20px;
      height: 15px;
      border-radius: 2px;
      object-fit: cover;
      vertical-align: middle;
    }
  `,
})
export class Flag {
  /** كود الدولة ISO alpha-2 بحروف صغيرة: 'sa', 'eg' */
  readonly code = input.required<string>();
}
