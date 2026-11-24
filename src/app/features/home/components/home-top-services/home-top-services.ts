import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdsService } from '../../../../core/services/ads-service';
import { AdCard } from '../../../../shared/ui/ad-card/ad-card';
import { SectionTitle } from '../../../../shared/ui/section-title/section-title';

@Component({
  selector: 'sg-home-top-services',
  imports: [RouterLink, AdCard, SectionTitle],
  templateUrl: './home-top-services.html',
  styleUrl: './home-top-services.scss',
})
export class HomeTopServices {
  protected readonly ads = inject(AdsService).featured;
}
