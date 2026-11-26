import { Injectable, signal } from '@angular/core';

export type Gender = 'male' | 'female' | '';

export interface IndividualData {
  gender: Gender;
  nationalId: string;
  nationality: string;
  files: File[];
}

export interface ProfileData {
  avatar: File | null;
  displayName: string;
  headline: string;
  bio: string;
}

export interface CompanyData {
  crn: string; // رقم السجل التجاري
  nationality: string;
  files: File[];
}

/** حالة خطوات الـ Onboarding (في الذاكرة فقط، ما تخزنهاش في localStorage) */
@Injectable({ providedIn: 'root' })
export class OnboardingStore {
  readonly individual = signal<IndividualData | null>(null);
  readonly profile = signal<ProfileData | null>(null);
  readonly company = signal<CompanyData | null>(null);
  readonly skills = signal<string[]>([]);

  private readonly nationality = signal('sa');
  readonly defaultNationality = this.nationality.asReadonly();

  seedNationality(code: string): void {
    this.nationality.set(code);
  }

  reset(): void {
    this.individual.set(null);
    this.profile.set(null);
    this.company.set(null);
    this.skills.set([]);
  }
}
