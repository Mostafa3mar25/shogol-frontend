import { DestroyRef, Signal, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { map } from 'rxjs';

export interface UrlFilters<F> {
  /** الفلاتر الحالية، بتتحدث لوحدها لما الـ URL يتغير */
  readonly filters: Signal<F>;
  /** يغيّر فلتر أو أكتر فوراً (يرجّع للصفحة 1 إلا لو التغيير هو الصفحة) */
  update(patch: Partial<F>): void;
  /** نفس update بس بينتظر 300ms من آخر استدعاء (للكتابة في حقول البحث) */
  updateDebounced(patch: Partial<F>): void;
  /** يمسح كل الفلاتر */
  clear(): void;
}

/**
 * مهم: لازم تتنادى كـ field في الكلاس (أو جوه الـ constructor)،
 * لأنها بتستخدم inject()، وده بيشتغل بس أثناء إنشاء الـ Component.
 */
export function urlFilters<F extends { page: number }>(
  parse: (p: ParamMap) => F,
  toParams: (f: Partial<F>) => Record<string, string | null>,
): UrlFilters<F> {
  const route = inject(ActivatedRoute);
  const router = inject(Router);

  const filters = toSignal(route.queryParamMap.pipe(map(parse)), {
    initialValue: parse(route.snapshot.queryParamMap),
  });

  let timer: ReturnType<typeof setTimeout> | undefined;
  inject(DestroyRef).onDestroy(() => clearTimeout(timer)); // نمسح المؤقت لو الصفحة اتقفلت

  const update = (patch: Partial<F>): void => {
    // أي فلتر جديد يرجّعنا للصفحة الأولى، إلا لو التغيير هو رقم الصفحة نفسه
    const next = 'page' in patch ? patch : { ...patch, page: 1 };
    router.navigate([], {
      relativeTo: route,
      queryParams: toParams(next),
      queryParamsHandling: 'merge', // باقي الـ params زي ما هي (null بيشيل param)
    });
  };

  return {
    filters,
    update,
    updateDebounced(patch) {
      clearTimeout(timer);
      timer = setTimeout(() => update(patch), 300);
    },
    clear() {
      router.navigate([], { relativeTo: route, queryParams: {} });
    },
  };
}
