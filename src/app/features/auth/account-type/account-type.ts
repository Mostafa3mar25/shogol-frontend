import { Component, computed, inject, input, linkedSignal } from '@angular/core';
import { Router } from '@angular/router';
import { ChoiceCard } from '../../../shared/ui/choice-card/choice-card';
import { Entity, RegistrationStore, Role } from '../registration-store';

@Component({
  selector: 'sg-account-type',
  imports: [ChoiceCard],
  templateUrl: './account-type.html',
})
export class AccountType {
  private readonly router = inject(Router);
  protected readonly store = inject(RegistrationStore);

  /** من الرابط: /auth/account-type?role=freelancer (زرار "كن مشتغل") */
  readonly role = input<string>();

  /** الدور المحدد من الرابط. أي قيمة غير الاتنين دول بنتجاهلها (الرابط مش موثوق) */
  protected readonly preset = computed<Role | null>(() => {
    const r = this.role();
    return r === 'freelancer' || r === 'client' ? r : null;
  });

  /** بيبدأ من خطوة النوع لو الدور معروف، وتقدر تغيّره بـ .set() زي أي signal */
  protected readonly step = linkedSignal<'role' | 'entity'>(() =>
    this.preset() ? 'entity' : 'role',
  );

  protected readonly roles: { value: Role; label: string; icon: string }[] = [
    { value: 'freelancer', label: 'حساب مشتغل', icon: 'bi-laptop' },
    { value: 'client', label: 'حساب مستخدم', icon: 'bi-person-workspace' },
  ];

  protected readonly entities: { value: Entity; label: string; icon: string }[] = [
    { value: 'individual', label: 'حساب فرد', icon: 'bi-person-circle' },
    { value: 'company', label: 'حساب شركة', icon: 'bi-building' },
  ];

  protected pickRole(role: Role): void {
    this.store.role.set(role);
    this.step.set('entity');
  }

  protected pickEntity(entity: Entity): void {
    // الدور من الرابط لو موجود (زرار "كن مشتغل")، وإلا من اختيار المستخدم
    const role = this.preset() ?? this.store.role();
    if (!role) {
      this.step.set('role'); // حماية: لو الدور مش معروف نرجّعه للخطوة الأولى
      return;
    }
    this.store.role.set(role);
    this.store.entity.set(entity);
    this.router.navigate(['/auth/register']);
  }

  protected back(): void {
    if (this.step() === 'entity' && !this.preset()) {
      this.step.set('role');
    } else {
      this.router.navigate([this.preset() ? '/' : '/auth/login']);
    }
  }
}
