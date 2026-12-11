import { SimpleChange } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Task } from '../../models/task.model';
import { TaskCardComponent } from './task-card';

describe('TaskCardComponent', () => {
  const sampleTask: Task = {
    id: 'task-99',
    title: 'Sample Card Task',
    description: 'Verify card rendering',
    status: 'todo',
    priority: 'high',
    category: 'QA',
    dueDate: '2020-01-01',
    assignee: 'Alex',
    tags: [],
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskCardComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should detect overdue tasks in ngOnChanges and emit toggleComplete', () => {
    const fixture = TestBed.createComponent(TaskCardComponent);
    fixture.componentRef.setInput('task', sampleTask);
    fixture.componentInstance.ngOnChanges({
      task: new SimpleChange(null, sampleTask, true),
    });
    fixture.detectChanges();

    expect(fixture.componentInstance.isOverdue).toBe(true);

    let emitted: Task | undefined;
    fixture.componentInstance.toggleComplete.subscribe((t) => (emitted = t));
    const toggleBtn = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    toggleBtn.click();
    expect(emitted?.id).toBe('task-99');
  });
});
