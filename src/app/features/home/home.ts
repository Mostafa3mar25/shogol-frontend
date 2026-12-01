import { Component } from '@angular/core';
import { HomeHero } from './components/home-hero/home-hero';
import { HomeQuote } from './components/home-quote/home-quote';
import { HomeFeatures } from './components/home-features/home-features';
import { HomeSteps } from './components/home-steps/home-steps';
import { HomeTopServices } from './components/home-top-services/home-top-services';
import { HomeContact } from './components/home-contact/home-contact';

@Component({
  selector: 'sg-home',
  imports: [HomeHero, HomeQuote, HomeFeatures, HomeSteps, HomeTopServices, HomeContact],
  template: `
    <div class="bg-white">
      <sg-home-hero />
      <sg-home-quote />
      <sg-home-features />
      <sg-home-steps />
      <sg-home-top-services />
      <sg-home-contact />
    </div>
  `,
})
export class  Home {}
