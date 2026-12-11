import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TaskFormComponent } from './task-form';

describe('TaskFormComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskFormComponent],
      providers: [provideRouter([]), provideHttpClient()],
    }).compileComponents();
  });

  it('should require title with at least 3 characters', () => {
    const fixture = TestBed.createComponent(TaskFormComponent);
    const component = fixture.componentInstance;

    expect(component.form.invalid).toBe(true);

    component.form.controls.title.setValue('ab');
    expect(component.form.controls.title.hasError('minlength')).toBe(true);

    component.form.controls.title.setValue('Valid Task Title');
    expect(component.form.controls.title.valid).toBe(true);
  });

  it('should reject past due dates', () => {
    const fixture = TestBed.createComponent(TaskFormComponent);
    const component = fixture.componentInstance;

    component.form.controls.dueDate.setValue('2020-01-01');
    expect(component.form.controls.dueDate.hasError('pastDate')).toBe(true);

    component.form.controls.dueDate.setValue('2099-12-31');
    expect(component.form.controls.dueDate.valid).toBe(true);
  });
});
