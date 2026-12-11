import { Component, input } from '@angular/core';
import { FormArray, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormField } from '../form-field/form-field';
import { Level } from '../level/level';

export type LevelRowGroup = FormGroup<{ label: FormControl<string>; level: FormControl<number> }>;

/** صف جديد: اسم + مستوى كفاءة (0 يعني لسه ما اتحددش، والصحيح من 1 لـ 5) */
export function createLevelRow(label = '', level = 0): LevelRowGroup {
  return new FormGroup({
    label: new FormControl(label, {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/\S/), Validators.maxLength(80)],
    }),
    level: new FormControl(level, {
      nonNullable: true,
      validators: [Validators.min(1), Validators.max(5)],
    }),
  });
}

@Component({
  selector: 'sg-level-rows',
  imports: [ReactiveFormsModule, FormField, Level],
  template: `
    @for (row of array().controls; track row; let i = $index) {
      <div class="row g-3 align-items-start mb-2" [formGroup]="row">
        <div class="col-md-7">
          <sg-form-field
            [label]="labelText()"
            [forId]="idPrefix() + i"
            [required]="true"
            [control]="row.controls.label"
            [messages]="{ required: 'هذا الحقل مطلوب', pattern: 'اكتب قيمة صحيحة' }"
          >
            <input
              [id]="idPrefix() + i"
              class="form-control"
              formControlName="label"
              [placeholder]="placeholder()"
              autocomplete="off"
            />
          </sg-form-field>
        </div>

        <div class="col-md-5">
          <span class="sg-label">الكفاءة <span class="text-danger">*</span></span>
          <div class="d-flex align-items-center gap-2 pt-1">
            <sg-level
              [editable]="true"
              [value]="row.controls.level.value"
              (valueChange)="setLevel(row, $event)"
            />
            <button
              type="button"
              class="btn btn-link text-danger p-0 ms-auto"
              [attr.aria-label]="'حذف الصف ' + (i + 1)"
              (click)="remove(i)"
            >
              <i class="bi bi-trash"></i>
            </button>
          </div>
          @if (row.controls.level.touched && row.controls.level.invalid) {
            <div class="text-danger small mt-1" role="alert">اختر مستوى الكفاءة</div>
          }
        </div>
      </div>
    }

    @if (array().length < max()) {
      <button type="button" class="btn btn-primary btn-sm mt-1" (click)="add()">
        <i class="bi bi-plus-lg me-1"></i>{{ addText() }}
      </button>
    }
  `,
})
export class LevelRows {
  readonly array = input.required<FormArray<LevelRowGroup>>();
  readonly idPrefix = input.required<string>();
  readonly labelText = input.required<string>();
  readonly addText = input.required<string>();
  readonly placeholder = input('');
  readonly max = input(10);

  protected add(): void {
    this.array().push(createLevelRow());
    this.array().markAsDirty(); // تعديل من الكود ما بيعملش dirty لوحده
  }

  protected remove(i: number): void {
    this.array().removeAt(i);
    this.array().markAsDirty();
  }

  protected setLevel(row: LevelRowGroup, value: number): void {
    row.controls.level.setValue(value);
    row.controls.level.markAsDirty();
    row.controls.level.markAsTouched();
  }
}
