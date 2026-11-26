import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { SKILL_BY_ID, SKILL_CATEGORIES, Skill } from '../../../core/data/skills';
import { CategoryTree } from '../../../shared/ui/category-tree/category-tree';
import { OnboardingStore } from '../onboarding-store';

@Component({
  selector: 'sg-skills',
  imports: [CategoryTree],
  templateUrl: './skills.html',
})
export class Skills {
  private readonly router = inject(Router);
  private readonly store = inject(OnboardingStore);

  protected readonly categories = SKILL_CATEGORIES;
  protected readonly selected = signal<string[]>(this.store.skills());
  protected readonly query = signal('');

  protected readonly chips = computed(() =>
    this.selected()
      .map((id) => SKILL_BY_ID.get(id))
      .filter((s): s is Skill => s !== undefined),
  );

  protected readonly countLabel = computed(() => {
    const n = this.selected().length;
    if (n === 0) return 'لم تختر أي مهارة بعد';
    if (n === 1) return 'مهارة واحدة';
    if (n === 2) return 'مهارتان';
    return n <= 10 ? `${n} مهارات` : `${n} مهارة`;
  });

  protected remove(id: string): void {
    this.selected.update((list) => list.filter((x) => x !== id));
  }

  protected next(): void {
    if (this.selected().length === 0) return;
    this.store.skills.set(this.selected());
    this.router.navigate(['/']); // لاحقاً: صفحة بروفايلي
  }

  protected back(): void {
    this.router.navigate(['/onboarding/company']);
  }
}
