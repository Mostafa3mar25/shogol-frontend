import { Injectable, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';

const SITE = 'شغل';
const DEFAULT_TITLE = 'شغل | SHOGOL';

@Injectable({ providedIn: 'root' })
export class PageTitle {
  private readonly title = inject(Title);

  /** من غير اسم، بيرجع للعنوان الافتراضي (الرئيسية) */
  set(page?: string | null): void {
    const name = page?.trim();
    this.title.setTitle(name ? `${name} | ${SITE}` : DEFAULT_TITLE);
  }
}
