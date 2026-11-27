import { Freelancer } from './../../../core/models/ad.model';
import { Component, inject, signal } from '@angular/core';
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

  protected readonly step = signal<'role' | 'entity'>('role');

  // الأيقونات مؤقتة من Bootstrap Icons، بدّلها برسومات XD لما تصدّرها
  protected readonly roles: { value: Role; label: string; icon: string }[] = [
    { value: 'freelancer', label: 'حساب مشتغل', icon: 'bi-laptop' },
    { value: 'client', label: 'حساب مستخدم', icon: 'bi-person-workspace' },
  ];

  protected readonly entities: { value: Entity; label: string; icon: string }[] = [
    { value: 'individual', label: 'حساب فرد', icon: 'bi-person-circle' },
    { value: 'company', label: 'حساب شركة', icon: 'bi-building' },
  ];

  protected pickRole(role: Role): void {  // Freelancer
    this.store.role.set(role);
    this.step.set('entity');  // فرد ام شركة
  }

  protected pickEntity(entity: Entity): void {
    this.store.entity.set(entity);
    this.router.navigate(['/auth/register']);
  }

  protected back(): void {
    if (this.step() === 'entity') this.step.set('role');
    else this.router.navigate(['/auth/login']);
  }
}
