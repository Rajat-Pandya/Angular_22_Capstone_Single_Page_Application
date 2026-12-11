import { TestBed } from '@angular/core/testing';
import { TranslationService } from './translation.service';

describe('TranslationService', () => {
  let service: TranslationService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(TranslationService);
  });

  it('should default to English and switch to Spanish', () => {
    expect(service.locale()).toBe('en');
    expect(service.translate('nav.tasks')).toBe('Tasks');

    service.setLocale('es');
    expect(service.locale()).toBe('es');
    expect(service.translate('nav.tasks')).toBe('Tareas');
  });

  it('should return key when translation is missing', () => {
    expect(service.translate('nonexistent.key')).toBe('nonexistent.key');
  });
});
