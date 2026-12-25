import { Component } from '@angular/core';
import { StaticPage } from '../../../shared/ui/static-page/static-page';
import { FAQ_ITEMS } from './faq-data';

@Component({
  selector: 'sg-faq',
  imports: [StaticPage],
  templateUrl: './faq.html',
  styleUrl: './faq.scss',
})
export class FaqPage {
  protected readonly items = FAQ_ITEMS;
}
