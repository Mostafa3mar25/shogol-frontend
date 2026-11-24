import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Ad } from '@core/models/ad.model';
import { Rating } from '../rating/rating';
import { Flag } from '../flag/flag';


@Component({
  selector: 'sg-ad-card',
  imports: [RouterLink, Rating, Flag],
  templateUrl: './ad-card.html',
  styleUrl: './ad-card.scss',
})
export class AdCard {
  readonly ad = input.required<Ad>();
}
