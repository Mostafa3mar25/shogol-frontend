import { CanDeactivateFn } from '@angular/router';

/** أي صفحة تقدر تقول "عندي تعديلات غير محفوظة" */
export interface HasUnsavedChanges {
  hasUnsavedChanges(): boolean;
}

/** بيسأل المستخدم قبل ما يغادر صفحة فيها تعديلات غير محفوظة */
export const unsavedChangesGuard: CanDeactivateFn<HasUnsavedChanges> = (component) =>
  !component.hasUnsavedChanges() || window.confirm('لديك تعديلات غير محفوظة. هل تريد المغادرة؟');
