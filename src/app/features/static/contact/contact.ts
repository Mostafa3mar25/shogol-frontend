import { Component } from '@angular/core';
import { Breadcrumb, Crumb } from '../../../shared/ui/breadcrumb/breadcrumb';
import { HomeContact } from '../../home/components/home-contact/home-contact';

@Component({
  selector: 'sg-contact-page',
  imports: [Breadcrumb, HomeContact],
  template: `
    <div class="container pt-4">
      <sg-breadcrumb [items]="crumbs" />
      <h1 class="visually-hidden">تواصل معنا</h1>
    </div>
    <sg-home-contact />
  `,
})
export class ContactPage {
  protected readonly crumbs: Crumb[] = [{ label: 'الرئيسية', link: '/' }, { label: 'تواصل معنا' }];
}
