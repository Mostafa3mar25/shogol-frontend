import { Component, inject, signal } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';

@Component({
  selector: 'sg-home-features',
  templateUrl: './home-features.html',
  styleUrl: './home-features.scss',
})
export class HomeFeatures {
  private readonly sanitizer = inject(DomSanitizer);

  protected readonly playing = signal(false);
  // غيّر VIDEO_ID بالفيديو الحقيقي
  protected readonly videoUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
    'https://www.youtube.com/embed/VIDEO_ID?autoplay=1',
  );

  protected readonly cards = [
    { icon: 'bi-graph-up-arrow', label: 'كشف أسعار السوق' },
    { icon: 'bi-hourglass-split', label: 'توفير الوقت' },
  ];
}
