import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { SectionTitle } from '@shared/ui/section-title/section-title';

@Component({
  selector: 'sg-home-quote',
  imports: [ReactiveFormsModule, SectionTitle],
  templateUrl: './home-quote.html',
  styleUrl: './home-quote.scss',
})
export class HomeQuote {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);

  protected readonly form = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.minLength(5)]],
    details: ['', [Validators.required, Validators.minLength(10)]],
  });

  protected readonly points = [
    { n: 'أولاً', text: 'ستطلب ولن تبحث، وسنوفر عليك البحث' },
    { n: 'ثانياً', text: 'ستكتشف سعر السوق للخدمة التي تبحث عنها' },
    { n: 'ثالثاً', text: 'ستنصحك السيرة الذكية بالمشتغلين الجاهزين لخدمتك' },
    { n: 'رابعاً', text: 'ستختار السعر والمشتغل الأنسب لك بكل ثقة وراحة بال' },
  ];

  protected next(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.router.navigate(['/requests/new'], { state: { draft: this.form.getRawValue() } });
  }
}
