import {
  Component,
  DestroyRef,
  ElementRef,
  OnInit,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  FormArray,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../../core/auth/auth-service';
import { COUNTRIES } from '../../../../core/data/locations';
import { PLATFORMS } from '../../../../core/data/platforms';
import { SKILL_BY_ID, SKILL_CATEGORIES, Skill } from '../../../../core/data/skills';
import { CategoryTree } from '../../../../shared/ui/category-tree/category-tree';
import { FileUpload } from '../../../../shared/ui/file-upload/file-upload';
import { FormField } from '../../../../shared/ui/form-field/form-field';
import { LevelRows, createLevelRow } from '../../../../shared/ui/level-rows/level-rows';
import { Modal } from '../../../../shared/ui/modal/modal';
import { PhoneInput } from '../../../../shared/ui/phone-input/phone-input';
import { httpUrl, normalizeUrl } from '../../../../shared/utils/url';
import { AccountProfile, ProfileUpdate } from '../../account.model';

const NOT_BLANK: ValidatorFn[] = [Validators.required, Validators.pattern(/\S/)];

function buildForm(p: AccountProfile, freelancer: boolean) {
  const siteUrl = (label: string): string =>
    p.externalSites.find((s) => s.name === label)?.url ?? '';

  return new FormGroup({
    name: new FormControl(p.name, {
      nonNullable: true,
      validators: [...NOT_BLANK, Validators.minLength(3), Validators.maxLength(60)],
    }),
    nameEn: new FormControl(p.nameEn, {
      nonNullable: true,
      validators: [Validators.pattern(/^[A-Za-z .'-]*$/), Validators.maxLength(60)],
    }),
    email: new FormControl(p.email, {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    headline: new FormControl(p.headline, {
      nonNullable: true,
      validators: freelancer ? [...NOT_BLANK, Validators.maxLength(60)] : [],
    }),
    gender: new FormControl(p.gender, { nonNullable: true }),
    nationality: new FormControl(p.nationality, {
      nonNullable: true,
      validators: Validators.required,
    }),
    entity: new FormControl(p.entity, { nonNullable: true }),
    // فاضي = بدون تغيير. ولو اتكتب لازم يكون هوية أو جواز صالح
    nationalId: new FormControl('', {
      nonNullable: true,
      validators: Validators.pattern(/^[A-Za-z0-9]{6,20}$/),
    }),
    bio: new FormControl(p.bio, { nonNullable: true, validators: Validators.maxLength(500) }),
    countryCode: new FormControl(p.countryCode, {
      nonNullable: true,
      validators: Validators.required,
    }),
    city: new FormControl(p.city, { nonNullable: true, validators: Validators.required }),
    region: new FormControl(p.region, { nonNullable: true, validators: Validators.maxLength(60) }),
    credentials: new FormArray(p.credentials.map((c) => createLevelRow(c.title, c.level))),
    languages: new FormArray(p.languages.map((l) => createLevelRow(l.name, l.level))),
    sites: new FormGroup(
      Object.fromEntries(
        PLATFORMS.map((pl) => [
          pl.key,
          new FormControl(siteUrl(pl.label), { nonNullable: true, validators: httpUrl }),
        ]),
      ),
    ),
    newFiles: new FormControl<File[]>([], { nonNullable: true }),
  });
}

type ProfileFormGroup = ReturnType<typeof buildForm>;

/** "+966 55 000 0000" → "550000000" (الرقم المحلي من غير كود الدولة) */
const localPhone = (phone: string): string => phone.replace(/\D/g, '').replace(/^966/, '');

@Component({
  selector: 'sg-profile-form',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    CategoryTree,
    FileUpload,
    FormField,
    LevelRows,
    Modal,
    PhoneInput,
  ],
  templateUrl: './profile-form.html',
})
export class ProfileForm implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly auth = inject(AuthService);

  readonly profile = input.required<AccountProfile>();
  readonly busy = input(false);
  readonly submitted = output<ProfileUpdate>();

  protected readonly isFreelancer = computed(() => this.auth.user()?.role === 'freelancer');
  protected readonly countries = COUNTRIES;
  protected readonly platforms = PLATFORMS;
  protected readonly categories = SKILL_CATEGORIES;

  // بيتبني في ngOnInit (الـ input مش جاهز في الـ constructor)
  protected form!: ProfileFormGroup;
  protected phone!: FormControl<string>;

  // حالات مش حقول إدخال عادية
  protected readonly skills = signal<string[]>([]);
  protected readonly skillsOpen = signal(false);
  protected readonly skillsQuery = signal('');
  protected readonly removedPortfolio = signal<number[]>([]);
  protected readonly country = signal('');
  protected readonly tried = signal(false); // اتضغط "حفظ" مرة على الأقل

  protected readonly cities = computed(
    () => COUNTRIES.find((c) => c.code === this.country())?.cities ?? [],
  );

  protected readonly skillItems = computed(() =>
    this.skills()
      .map((id) => SKILL_BY_ID.get(id))
      .filter((s): s is Skill => s !== undefined),
  );

  protected readonly keptPortfolio = computed(() =>
    this.profile().portfolio.filter((p) => !this.removedPortfolio().includes(p.id)),
  );

  ngOnInit(): void {
    const p = this.profile();
    this.form = buildForm(p, this.isFreelancer());
    this.phone = new FormControl(
      { value: localPhone(p.phone), disabled: true },
      { nonNullable: true },
    );
    this.skills.set([...p.skillIds]);
    this.country.set(p.countryCode);

    // تغيير الدولة بيفضّي المدينة (المدن بتتحدد حسب الدولة)
    this.form.controls.countryCode.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((code) => {
        this.country.set(code);
        this.form.controls.city.reset('');
      });
  }

  /** للصفحة (للـ Guard): في تعديلات غير محفوظة؟ */
  dirty(): boolean {
    return this.form?.dirty ?? false;
  }

  /** الصفحة بتناديها بعد ما الحفظ ينجح */
  markSaved(): void {
    this.form.controls.newFiles.setValue([]);
    this.form.controls.nationalId.reset('');
    this.removedPortfolio.set([]);
    this.form.markAsPristine();
    this.tried.set(false);
  }

  protected setSkills(ids: string[]): void {
    this.skills.set(ids);
    this.form.markAsDirty();
  }

  protected removeSkill(id: string): void {
    this.setSkills(this.skills().filter((s) => s !== id));
  }

  protected removePortfolio(id: number): void {
    this.removedPortfolio.update((list) => [...list, id]);
    this.form.markAsDirty();
  }

  protected submit(): void {
    this.tried.set(true);
    const skillsMissing = this.isFreelancer() && this.skills().length === 0;

    if (this.form.invalid || skillsMissing) {
      this.form.markAllAsTouched();
      this.focusFirstError();
      return;
    }

    const v = this.form.getRawValue();
    this.submitted.emit({
      name: v.name.trim(),
      nameEn: v.nameEn.trim(),
      email: v.email.trim(),
      headline: v.headline.trim(),
      gender: v.gender,
      nationality: v.nationality,
      entity: v.entity,
      nationalId: v.nationalId.trim() || null,
      bio: v.bio.trim(),
      countryCode: v.countryCode,
      city: v.city,
      region: v.region.trim(),
      skillIds: this.skills(),
      credentials: v.credentials.map((r) => ({ title: r.label.trim(), level: r.level })),
      languages: v.languages.map((r) => ({ name: r.label.trim(), level: r.level })),
      externalSites: PLATFORMS.filter((pl) => v.sites[pl.key].trim()).map((pl) => ({
        name: pl.label,
        url: normalizeUrl(v.sites[pl.key]),
      })),
      keepPortfolio: this.keptPortfolio().map((x) => x.id),
      newPortfolio: v.newFiles,
    });
  }

  /** الفورم طويل: بعد محاولة فاشلة نوديه لأول حقل غلط */
  private focusFirstError(): void {
    const root = this.host.nativeElement;
    const el =
      root.querySelector<HTMLElement>('input.ng-invalid, textarea.ng-invalid, select.ng-invalid') ??
      root.querySelector<HTMLElement>('#skills-section'); // لو المشكلة في المجالات
    el?.scrollIntoView({ block: 'center' });
    el?.focus?.();
  }
}
