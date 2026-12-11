import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { CreateTaskDto, Task, TaskFilter, TaskPriority, TaskStats, UpdateTaskDto } from '../models/task.model';
import { TaskApiService } from './task-api.service';

export interface ToastMessage {
  key: string;
  type: 'success' | 'error' | 'info';
}

const PRIORITY_RANK: Record<TaskPriority, number> = {
  high: 3,
  medium: 2,
  low: 1,
};

const DEFAULT_FILTER: TaskFilter = {
  q: '',
  status: 'all',
  priority: 'all',
  sortBy: 'newest',
};

@Injectable({ providedIn: 'root' })
export class TaskStateService {
  private readonly api = inject(TaskApiService);

  private readonly _tasks = signal<Task[]>([]);
  private readonly _loading = signal<boolean>(false);
  private readonly _error = signal<string | null>(null);
  private readonly _filter = signal<TaskFilter>(DEFAULT_FILTER);
  private readonly _toast = signal<ToastMessage | null>(null);

  readonly tasks = this._tasks.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();
  readonly filter = this._filter.asReadonly();
  readonly toast = this._toast.asReadonly();

  readonly stats = computed<TaskStats>(() => {
    const list = this._tasks();
    return {
      total: list.length,
      todo: list.filter((t) => t.status === 'todo').length,
      inProgress: list.filter((t) => t.status === 'in-progress').length,
      done: list.filter((t) => t.status === 'done').length,
      highPriority: list.filter((t) => t.priority === 'high' && t.status !== 'done').length,
    };
  });

  readonly filteredTasks = computed<Task[]>(() => {
    const list = this._tasks();
    const { q, status, priority, sortBy } = this._filter();
    const query = q.trim().toLowerCase();

    const filtered = list.filter((task) => {
      if (status !== 'all' && task.status !== status) return false;
      if (priority !== 'all' && task.priority !== priority) return false;
      if (query.length >= 2) {
        const matches =
          task.title.toLowerCase().includes(query) ||
          task.description.toLowerCase().includes(query) ||
          task.category.toLowerCase().includes(query) ||
          task.assignee.toLowerCase().includes(query);
        if (!matches) return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'priority') {
        return PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority];
      }
      if (sortBy === 'dueDate') {
        if (!a.dueDate && !b.dueDate) return 0;
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return a.dueDate.localeCompare(b.dueDate);
      }
      return b.createdAt.localeCompare(a.createdAt);
    });
  });

  loadTasks(): void {
    this._loading.set(true);
    this._error.set(null);
    this.api.getTasks().subscribe({
      next: (tasks) => {
        this._tasks.set(tasks);
        this._loading.set(false);
      },
      error: (err: Error) => {
        this._error.set(err.message);
        this._loading.set(false);
      },
    });
  }

  createTask(dto: CreateTaskDto): Observable<Task> {
    return this.api.createTask(dto).pipe(
      tap({
        next: (created) => {
          this._tasks.update((list) => [created, ...list]);
          this.showToast('toast.created', 'success');
        },
        error: () => this.showToast('toast.error', 'error'),
      })
    );
  }

  updateTask(id: string, dto: UpdateTaskDto): Observable<Task> {
    return this.api.updateTask(id, dto).pipe(
      tap({
        next: (updated) => {
          this._tasks.update((list) => list.map((t) => (t.id === id ? updated : t)));
          this.showToast('toast.updated', 'success');
        },
        error: () => this.showToast('toast.error', 'error'),
      })
    );
  }

  toggleTaskStatus(task: Task): void {
    const nextStatus = task.status === 'done' ? 'todo' : 'done';
    this.updateTask(task.id, { status: nextStatus }).subscribe();
  }

  deleteTask(id: string): Observable<{ deleted: boolean; id: string }> {
    return this.api.deleteTask(id).pipe(
      tap({
        next: () => {
          this._tasks.update((list) => list.filter((t) => t.id !== id));
          this.showToast('toast.deleted', 'info');
        },
        error: () => this.showToast('toast.error', 'error'),
      })
    );
  }

  resetDemoData(): void {
    this._loading.set(true);
    this._error.set(null);
    this.api.resetDemoData().subscribe({
      next: (tasks) => {
        this._tasks.set(tasks);
        this._loading.set(false);
        this.showToast('toast.reset', 'info');
      },
      error: (err: Error) => {
        this._error.set(err.message);
        this._loading.set(false);
      },
    });
  }

  setFilter(partial: Partial<TaskFilter>): void {
    this._filter.update((current) => ({ ...current, ...partial }));
  }

  resetFilter(): void {
    this._filter.set(DEFAULT_FILTER);
  }

  showToast(key: string, type: ToastMessage['type'] = 'info'): void {
    this._toast.set({ key, type });
    setTimeout(() => {
      if (this._toast()?.key === key) {
        this._toast.set(null);
      }
    }, 3500);
  }

  clearToast(): void {
    this._toast.set(null);
  }
}
