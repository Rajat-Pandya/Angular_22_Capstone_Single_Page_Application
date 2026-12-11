import { DatePipe } from '@angular/common';
import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { Task } from '../../models/task.model';
import { TranslatePipe } from '../../pipes/translate.pipe';
import { TaskApiService } from '../../services/task-api.service';
import { TaskStateService } from '../../services/task-state.service';

@Component({
  selector: 'app-task-detail',
  standalone: true,
  imports: [RouterLink, DatePipe, TranslatePipe],
  templateUrl: './task-detail.html',
  styleUrl: './task-detail.css',
})
export class TaskDetailComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly api = inject(TaskApiService);
  private readonly state = inject(TaskStateService);

  readonly task = signal<Task | null>(null);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  private routeSub?: Subscription;

  ngOnInit(): void {
    this.routeSub = this.route.paramMap.subscribe((params) => {
      const id = params.get('id');
      if (id) {
        this.fetchTask(id);
      }
    });
  }

  ngOnDestroy(): void {
    this.routeSub?.unsubscribe();
  }

  fetchTask(id: string): void {
    this.loading.set(true);
    this.error.set(null);
    this.api.getTaskById(id).subscribe({
      next: (task) => {
        this.task.set(task);
        this.loading.set(false);
      },
      error: (err: Error) => {
        this.error.set(err.message);
        this.loading.set(false);
      },
    });
  }

  toggleStatus(): void {
    const current = this.task();
    if (!current) return;
    const nextStatus = current.status === 'done' ? 'todo' : 'done';
    this.state.updateTask(current.id, { status: nextStatus }).subscribe({
      next: (updated) => this.task.set(updated),
    });
  }

  deleteCurrent(): void {
    const current = this.task();
    if (!current) return;
    this.state.deleteTask(current.id).subscribe({
      next: () => this.router.navigate(['/tasks']),
    });
  }
}
