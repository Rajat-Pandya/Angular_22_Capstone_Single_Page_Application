import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, of, throwError } from 'rxjs';
import { SEED_TASKS } from '../data/seed-tasks';
import { CreateTaskDto, Task, UpdateTaskDto } from '../models/task.model';

const FALLBACK_STORAGE_KEY = 'taskflow_fallback_tasks';

@Injectable({ providedIn: 'root' })
export class TaskApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/tasks';

  getTasks(): Observable<Task[]> {
    return this.http.get<Task[]>(this.baseUrl).pipe(
      catchError((err) => {
        if (this.shouldUseLocalFallback(err)) {
          return of(this.readLocalTasks());
        }
        return this.handleError(err);
      })
    );
  }

  getTaskById(id: string): Observable<Task> {
    return this.http.get<Task>(`${this.baseUrl}/${encodeURIComponent(id)}`).pipe(
      catchError((err) => {
        if (this.shouldUseLocalFallback(err)) {
          const found = this.readLocalTasks().find((t) => t.id === id);
          return found
            ? of(found)
            : throwError(() => new Error(`Task "${id}" not found.`));
        }
        return this.handleError(err);
      })
    );
  }

  createTask(dto: CreateTaskDto): Observable<Task> {
    return this.http.post<Task>(this.baseUrl, dto).pipe(
      catchError((err) => {
        if (this.shouldUseLocalFallback(err)) {
          const now = new Date().toISOString();
          const newTask: Task = {
            id: `task-${Date.now()}`,
            title: dto.title.trim(),
            description: (dto.description || '').trim(),
            status: dto.status || 'todo',
            priority: dto.priority || 'medium',
            category: (dto.category || 'General').trim(),
            dueDate: dto.dueDate || '',
            assignee: (dto.assignee || '').trim(),
            tags: Array.isArray(dto.tags) ? dto.tags : [],
            createdAt: now,
            updatedAt: now,
          };
          const tasks = [newTask, ...this.readLocalTasks()];
          this.writeLocalTasks(tasks);
          return of(newTask);
        }
        return this.handleError(err);
      })
    );
  }

  updateTask(id: string, dto: UpdateTaskDto): Observable<Task> {
    return this.http.patch<Task>(`${this.baseUrl}/${encodeURIComponent(id)}`, dto).pipe(
      catchError((err) => {
        if (this.shouldUseLocalFallback(err)) {
          const tasks = this.readLocalTasks();
          const idx = tasks.findIndex((t) => t.id === id);
          if (idx === -1) {
            return throwError(() => new Error(`Task "${id}" not found.`));
          }
          const updated: Task = {
            ...tasks[idx],
            ...dto,
            id: tasks[idx].id,
            createdAt: tasks[idx].createdAt,
            updatedAt: new Date().toISOString(),
          };
          tasks[idx] = updated;
          this.writeLocalTasks(tasks);
          return of(updated);
        }
        return this.handleError(err);
      })
    );
  }

  deleteTask(id: string): Observable<{ deleted: boolean; id: string }> {
    return this.http
      .delete<{ deleted: boolean; id: string }>(`${this.baseUrl}/${encodeURIComponent(id)}`)
      .pipe(
        catchError((err) => {
          if (this.shouldUseLocalFallback(err)) {
            const tasks = this.readLocalTasks().filter((t) => t.id !== id);
            this.writeLocalTasks(tasks);
            return of({ deleted: true, id });
          }
          return this.handleError(err);
        })
      );
  }

  resetDemoData(): Observable<Task[]> {
    return this.http.post<Task[]>(`${this.baseUrl}/reset`, {}).pipe(
      catchError((err) => {
        if (this.shouldUseLocalFallback(err)) {
          const seeded = structuredClone(SEED_TASKS);
          this.writeLocalTasks(seeded);
          return of(seeded);
        }
        return this.handleError(err);
      })
    );
  }

  private shouldUseLocalFallback(error: unknown): boolean {
    if (error instanceof HttpErrorResponse) {
      // 0 = network down, 502/504 = proxy target not running, 200 with HTML = SPA fallback
      const isHtmlParseError =
        error.status === 200 &&
        typeof error.error?.text === 'string' &&
        error.error.text.trim().startsWith('<');
      return (
        error.status === 0 ||
        error.status === 502 ||
        error.status === 504 ||
        isHtmlParseError ||
        error.message.includes('is not valid JSON')
      );
    }
    return error instanceof Error && error.message.includes('is not valid JSON');
  }

  private readLocalTasks(): Task[] {
    try {
      const raw = localStorage.getItem(FALLBACK_STORAGE_KEY);
      if (raw) {
        return JSON.parse(raw) as Task[];
      }
      const seeded = structuredClone(SEED_TASKS);
      this.writeLocalTasks(seeded);
      return seeded;
    } catch {
      return structuredClone(SEED_TASKS);
    }
  }

  private writeLocalTasks(tasks: Task[]): void {
    try {
      localStorage.setItem(FALLBACK_STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // Ignore storage errors
    }
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    let message = 'An unexpected network error occurred.';
    if (error.error?.message) {
      message = error.error.message;
    } else if (error.message) {
      message = error.message;
    }
    return throwError(() => new Error(message));
  }
}
