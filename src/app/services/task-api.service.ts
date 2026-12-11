import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, throwError } from 'rxjs';
import { CreateTaskDto, Task, UpdateTaskDto } from '../models/task.model';

@Injectable({ providedIn: 'root' })
export class TaskApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/tasks';

  getTasks(): Observable<Task[]> {
    return this.http.get<Task[]>(this.baseUrl).pipe(catchError(this.handleError));
  }

  getTaskById(id: string): Observable<Task> {
    return this.http
      .get<Task>(`${this.baseUrl}/${encodeURIComponent(id)}`)
      .pipe(catchError(this.handleError));
  }

  createTask(dto: CreateTaskDto): Observable<Task> {
    return this.http.post<Task>(this.baseUrl, dto).pipe(catchError(this.handleError));
  }

  updateTask(id: string, dto: UpdateTaskDto): Observable<Task> {
    return this.http
      .patch<Task>(`${this.baseUrl}/${encodeURIComponent(id)}`, dto)
      .pipe(catchError(this.handleError));
  }

  deleteTask(id: string): Observable<{ deleted: boolean; id: string }> {
    return this.http
      .delete<{ deleted: boolean; id: string }>(`${this.baseUrl}/${encodeURIComponent(id)}`)
      .pipe(catchError(this.handleError));
  }

  resetDemoData(): Observable<Task[]> {
    return this.http.post<Task[]>(`${this.baseUrl}/reset`, {}).pipe(catchError(this.handleError));
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    let message = 'An unexpected network error occurred.';
    if (error.status === 0) {
      message = 'Cannot reach the API server. Make sure "npm run api" is running on port 3001.';
    } else if (error.error?.message) {
      message = error.error.message;
    } else if (error.message) {
      message = error.message;
    }
    return throwError(() => new Error(message));
  }
}
