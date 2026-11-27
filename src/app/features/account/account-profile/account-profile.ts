import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth-service';
import { SKILL_BY_ID } from '../../../core/data/skills';
import { EmptyState } from '../../../shared/ui/empty-state/empty-state';
import { LevelList } from '../../../shared/ui/level-list/level-list';
import { AccountService } from '../account-service';
import { AccountProfile } from '../account.model';

@Component({
  selector: 'sg-account-profile',
  imports: [RouterLink, EmptyState, LevelList],
  templateUrl: './account-profile.html',
})
export class AccountProfilePage {
  private readonly auth = inject(AuthService);

  protected readonly me = inject(AccountService).me;
  protected readonly data = computed(() => this.me.value() ?? null);
  protected readonly isFreelancer = computed(() => this.auth.user()?.role === 'freelancer');

  protected readonly skills = computed(() =>
    (this.data()?.skillIds ?? [])
      .map((id) => SKILL_BY_ID.get(id)?.name)
      .filter((name): name is string => !!name),
  );

  protected readonly languageItems = computed(() =>
    (this.data()?.languages ?? []).map((l) => ({ id: l.id, title: l.name, level: l.level })),
  );

  protected readonly genderLabel: Record<AccountProfile['gender'], string> = {
    male: 'ذكر',
    female: 'أنثى',
    '': '—',
  };
}
