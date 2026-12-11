import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Locale } from '../../i18n/translations';
import { TranslatePipe } from '../../pipes/translate.pipe';
import { TaskStateService } from '../../services/task-state.service';
import { TranslationService } from '../../services/translation.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, TranslatePipe],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class NavbarComponent {
  readonly state = inject(TaskStateService);
  readonly i18n = inject(TranslationService);
  readonly menuOpen = signal(false);

  toggleMenu(): void {
    this.menuOpen.update((v) => !v);
  }

  closeMenu(): void {
    this.menuOpen.set(false);
  }

  switchLocale(locale: Locale): void {
    this.i18n.setLocale(locale);
  }
}
