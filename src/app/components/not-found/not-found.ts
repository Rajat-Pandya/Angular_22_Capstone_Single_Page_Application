import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '../../pipes/translate.pipe';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink, TranslatePipe],
  template: `
    <section class="not-found card">
      <h1>{{ 'notFound.title' | translate }}</h1>
      <p>{{ 'notFound.desc' | translate }}</p>
      <a class="btn btn-primary" routerLink="/tasks">{{ 'notFound.home' | translate }}</a>
    </section>
  `,
  styles: `
    .not-found {
      text-align: center;
      padding: 3rem 1.5rem;
      max-width: 32rem;
      margin: 2rem auto;
    }
    .not-found p {
      color: var(--text-secondary);
      margin: 0.75rem 0 1.5rem;
    }
  `,
})
export class NotFoundComponent {}
