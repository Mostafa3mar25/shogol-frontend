import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'sg-search-bar',
  imports: [RouterLink],
  templateUrl: './search-bar.html',
  styleUrl: './search-bar.scss',
})
export class SearchBar {
  private readonly router = inject(Router);

  protected readonly scope = signal('freelancers');
  protected readonly term = signal('');

  protected readonly scopes = [
    { value: 'freelancers', label: 'المشتغلين' },
    { value: 'requests', label: 'الطلبات' },
    { value: 'ads', label: 'الإعلانات' },
  ];

  protected search(): void {
    const q = this.term().trim();
    this.router.navigate(['/', this.scope()], { queryParams: q ? { q } : {} });
  }
}
