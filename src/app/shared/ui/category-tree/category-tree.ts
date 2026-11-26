import { Component, computed, input, model, signal } from '@angular/core';
import { Skill, SkillCategory } from '../../../core/data/skills';
import { normalizeArabic } from '../../utils/text';

interface VisibleCategory {
  cat: SkillCategory;
  skills: Skill[];
}

@Component({
  selector: 'sg-category-tree',
  template: `
    <ul class="list-unstyled m-0">
      @for (v of visible(); track v.cat.id) {
        <li class="sg-cat">
          <div class="d-flex align-items-center justify-content-between">
            <label class="d-flex align-items-center gap-2 fw-bold py-1">
              <input
                type="checkbox"
                class="form-check-input m-0"
                [checked]="state(v.cat) === 'all'"
                [indeterminate]="state(v.cat) === 'some'"
                (change)="toggleCategory(v.cat)"
              />
              <span>{{ v.cat.name }}</span>
            </label>
            <button
              type="button"
              class="sg-chev"
              [attr.aria-expanded]="isOpen(v.cat)"
              [attr.aria-label]="(isOpen(v.cat) ? 'طي ' : 'توسيع ') + v.cat.name"
              (click)="toggleOpen(v.cat)"
            >
              <i class="bi" [class]="isOpen(v.cat) ? 'bi-chevron-up' : 'bi-chevron-down'"></i>
            </button>
          </div>

          @if (isOpen(v.cat)) {
            <ul class="list-unstyled ps-4 mb-2">
              @for (s of v.skills; track s.id) {
                <li>
                  <label class="d-flex align-items-center gap-2 small py-1">
                    <input
                      type="checkbox"
                      class="form-check-input m-0"
                      [checked]="selectedSet().has(s.id)"
                      (change)="toggleSkill(s.id)"
                    />
                    <span>{{ s.name }}</span>
                  </label>
                </li>
              }
            </ul>
          }
        </li>
      } @empty {
        <li class="text-secondary small p-2">لا توجد نتائج مطابقة</li>
      }
    </ul>
  `,
  styles: `
    .sg-chev {
      border: 0;
      background: transparent;
      color: var(--sg-muted);
      padding: 0.25rem;
      line-height: 1;
    }
    .sg-chev:hover {
      color: var(--sg-navy);
    }
  `,
})
export class CategoryTree {
  readonly categories = input.required<SkillCategory[]>();
  readonly query = input('');
  /** معرّفات المهارات المختارة (two-way: [(selected)]) */
  readonly selected = model<string[]>([]);

  private readonly opened = signal<ReadonlySet<string>>(new Set());
  protected readonly selectedSet = computed(() => new Set(this.selected()));

  protected readonly visible = computed<VisibleCategory[]>(() => {
    const q = normalizeArabic(this.query());
    if (!q) return this.categories().map((cat) => ({ cat, skills: cat.skills }));

    return this.categories().flatMap((cat) => {
      if (normalizeArabic(cat.name).includes(q)) return [{ cat, skills: cat.skills }];
      const skills = cat.skills.filter((s) => normalizeArabic(s.name).includes(q));
      return skills.length ? [{ cat, skills }] : [];
    });
  });

  protected isOpen(cat: SkillCategory): boolean {
    return this.query().trim() !== '' || this.opened().has(cat.id);
  }

  protected toggleOpen(cat: SkillCategory): void {
    const next = new Set(this.opened());
    if (next.has(cat.id)) next.delete(cat.id);
    else next.add(cat.id);
    this.opened.set(next);
  }

  protected state(cat: SkillCategory): 'all' | 'some' | 'none' {
    const sel = this.selectedSet();
    const n = cat.skills.filter((s) => sel.has(s.id)).length;
    return n === 0 ? 'none' : n === cat.skills.length ? 'all' : 'some';
  }

  protected toggleCategory(cat: SkillCategory): void {
    const next = new Set(this.selected());
    const removing = this.state(cat) === 'all';
    for (const s of cat.skills) {
      if (removing) next.delete(s.id);
      else next.add(s.id);
    }
    this.selected.set([...next]);
  }

  protected toggleSkill(id: string): void {
    const next = new Set(this.selected());
    if (next.has(id)) next.delete(id);
    else next.add(id);
    this.selected.set([...next]);
  }
}
