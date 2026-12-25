import { Injectable, inject } from '@angular/core';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { PageTitle } from './page-title';

@Injectable({ providedIn: 'root' })
export class AppTitleStrategy extends TitleStrategy {
  private readonly pageTitle = inject(PageTitle);

  override updateTitle(snapshot: RouterStateSnapshot): void {
    // أعمق Route له title (لو مفيش، بيرجع للعنوان الافتراضي)
    this.pageTitle.set(this.buildTitle(snapshot));
  }
}
