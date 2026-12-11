import { Injectable, signal } from '@angular/core';
import { Locale, TRANSLATIONS } from '../i18n/translations';

const STORAGE_KEY = 'taskflow_locale';

@Injectable({ providedIn: 'root' })
export class TranslationService {
  readonly locale = signal<Locale>(this.loadInitialLocale());

  constructor() {
    this.syncDocumentLang(this.locale());
  }

  setLocale(locale: Locale): void {
    this.locale.set(locale);
    this.syncDocumentLang(locale);
    try {
      localStorage.setItem(STORAGE_KEY, locale);
    } catch {
      // Ignore storage errors in restricted environments
    }
  }

  translate(key: string): string {
    const current = this.locale();
    return TRANSLATIONS[current]?.[key] ?? TRANSLATIONS.en[key] ?? key;
  }

  private loadInitialLocale(): Locale {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'en' || saved === 'es') {
        return saved;
      }
    } catch {
      // Ignore storage errors
    }
    return 'en';
  }

  private syncDocumentLang(locale: Locale): void {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = locale;
    }
  }
}
