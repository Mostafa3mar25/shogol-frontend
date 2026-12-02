import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { filter, map, startWith } from 'rxjs';

@Component({
  selector: 'sg-wizard-layout',
  imports: [RouterOutlet, RouterLink],
  template: `
    <div class="d-flex flex-column min-vh-100">
      <header class="bg-white">
        <div class="sg-top-bar"></div>
        <div class="container py-2">
          <a routerLink="/" aria-label="الرئيسية"
            ><img src="images/Shogol Dynamic Tech Logo.png" alt="شغل" height="40"
          /></a>
        </div>
        <div
          class="sg-progress"
          role="progressbar"
          aria-label="تقدم التسجيل"
          aria-valuemin="0"
          aria-valuemax="100"
          [attr.aria-valuenow]="state().progress"
        >
          <div class="sg-progress-fill" [style.width.%]="state().progress"></div>
        </div>
      </header>

      <main
        class="flex-grow-1 p-3"
        [class.d-flex]="!state().wide"
        [class.align-items-center]="!state().wide"
        [class.justify-content-center]="!state().wide"
      >
        <div
          class="w-100 mx-auto"
          [class.sg-card]="!state().wide"
          [class.shadow-sm]="!state().wide"
          [class.p-4]="!state().wide"
          [class.p-md-5]="!state().wide"
          [style.max-width]="state().wide ? '1140px' : '480px'"
        >
          <router-outlet />
        </div>
      </main>
    </div>
  `,
  styles: `
    .sg-progress {
      height: 3px;
      background: var(--sg-border);
    }
    .sg-progress-fill {
      height: 100%;
      background: var(--sg-teal);
      transition: width 0.3s ease;
    }
  `,
})
export class WizardLayout {
  private readonly router = inject(Router);

  protected readonly state = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      startWith(null),
      map(() => {
        let route = this.router.routerState.snapshot.root;
        while (route.firstChild) route = route.firstChild;
        return {
          progress: (route.data['progress'] as number | undefined) ?? 0,
          wide: (route.data['wide'] as boolean | undefined) ?? false,
        };
      }),
    ),
    { initialValue: { progress: 0, wide: false } },
  );
}
