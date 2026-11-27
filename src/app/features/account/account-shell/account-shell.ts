import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AccountSidebar } from '../components/account-sidebar/account-sidebar';

@Component({
  selector: 'sg-account-shell',
  imports: [RouterOutlet, AccountSidebar],
  template: `
    <div class="sg-cover"></div>
    <div class="container pt-3 pb-5">
      <div class="row g-4">
        <aside class="col-lg-3"><sg-account-sidebar /></aside>
        <section class="col-lg-9"><router-outlet /></section>
      </div>
    </div>
  `,
  styles: `
    .sg-cover {
      height: 130px;
      background: var(--sg-navy);
    }
  `,
})
export class AccountShell {}
