import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Ad } from '../../../core/models/ad.model';
import { TimeAgo } from '../../pipes/time-ago';
import { Flag } from '../flag/flag';
import { Rating } from '../rating/rating';

@Component({
  selector: 'sg-ad-card',
  imports: [RouterLink, Rating, Flag, TimeAgo],
  templateUrl: './ad-card.html',
  styleUrl: './ad-card.scss',
})
export class AdCard {
  readonly ad = input.required<Ad>();
  /** صورة على الجنب (للقوائم)، والافتراضي عمودي (للـ Home) */
  readonly horizontal = input(false);
}
