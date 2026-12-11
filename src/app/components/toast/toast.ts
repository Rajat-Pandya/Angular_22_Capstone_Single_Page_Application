import { Component, inject } from '@angular/core';
import { TranslatePipe } from '../../pipes/translate.pipe';
import { TaskStateService } from '../../services/task-state.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [TranslatePipe],
  template: `
    @if (state.toast(); as toast) {
      <div
        class="toast"
        [class]="'toast toast-' + toast.type"
        role="status"
        aria-live="polite"
      >
        <span>{{ toast.key | translate }}</span>
        <button
          type="button"
          class="toast-close"
          (click)="state.clearToast()"
          aria-label="Dismiss notification"
        >
          ✕
        </button>
      </div>
    }
  `,
  styles: `
    .toast {
      position: fixed;
      bottom: 1.5rem;
      right: 1.5rem;
      z-index: 60;
      display: flex;
      align-items: center;
      gap: 0.875rem;
      padding: 0.75rem 1rem;
      border-radius: 0.625rem;
      color: #ffffff;
      font-weight: 500;
      box-shadow: var(--shadow-md);
      max-width: min(90vw, 24rem);
    }
    .toast-success { background: #15803d; }
    .toast-error { background: #b91c1c; }
    .toast-info { background: #1d4ed8; }
    .toast-close {
      background: transparent;
      border: none;
      color: inherit;
      cursor: pointer;
      font-size: 1rem;
      line-height: 1;
      padding: 0.2rem;
    }
  `,
})
export class ToastComponent {
  readonly state = inject(TaskStateService);
}
