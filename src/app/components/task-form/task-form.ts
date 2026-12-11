import { Component, OnInit, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CreateTaskDto, TaskPriority, TaskStatus } from '../../models/task.model';
import { TranslatePipe } from '../../pipes/translate.pipe';
import { TaskApiService } from '../../services/task-api.service';
import { TaskStateService } from '../../services/task-state.service';

export function futureOrTodayDateValidator(control: AbstractControl): ValidationErrors | null {
  const value = control.value as string;
  if (!value) return null;
  const today = new Date().toISOString().slice(0, 10);
  return value < today ? { pastDate: true } : null;
}

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, TranslatePipe],
  templateUrl: './task-form.html',
  styleUrl: './task-form.css',
})
export class TaskFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly api = inject(TaskApiService);
  private readonly state = inject(TaskStateService);

  readonly isEditMode = signal(false);
  readonly taskId = signal<string | null>(null);
  readonly loading = signal(false);
  readonly submitting = signal(false);
  readonly submitError = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
    description: ['', [Validators.maxLength(500)]],
    status: ['todo' as TaskStatus, [Validators.required]],
    priority: ['medium' as TaskPriority, [Validators.required]],
    category: ['General', [Validators.required, Validators.maxLength(40)]],
    dueDate: ['', [futureOrTodayDateValidator]],
    assignee: ['', [Validators.maxLength(60)]],
    tagsInput: [''],
  });

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode.set(true);
      this.taskId.set(id);
      this.loadTaskForEdit(id);
    }
  }

  private loadTaskForEdit(id: string): void {
    this.loading.set(true);
    this.api.getTaskById(id).subscribe({
      next: (task) => {
        this.form.patchValue({
          title: task.title,
          description: task.description,
          status: task.status,
          priority: task.priority,
          category: task.category,
          dueDate: task.dueDate,
          assignee: task.assignee,
          tagsInput: task.tags.join(', '),
        });
        this.loading.set(false);
      },
      error: (err: Error) => {
        this.submitError.set(err.message);
        this.loading.set(false);
      },
    });
  }

  hasError(controlName: keyof typeof this.form.controls, errorCode: string): boolean {
    const ctrl = this.form.controls[controlName];
    return ctrl.hasError(errorCode) && (ctrl.touched || ctrl.dirty);
  }

  isInvalid(controlName: keyof typeof this.form.controls): boolean {
    const ctrl = this.form.controls[controlName];
    return ctrl.invalid && (ctrl.touched || ctrl.dirty);
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    const dto: CreateTaskDto = {
      title: raw.title.trim(),
      description: raw.description.trim(),
      status: raw.status,
      priority: raw.priority,
      category: raw.category.trim(),
      dueDate: raw.dueDate,
      assignee: raw.assignee.trim(),
      tags: raw.tagsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    };

    this.submitting.set(true);
    this.submitError.set(null);

    const id = this.taskId();
    const request$ =
      this.isEditMode() && id ? this.state.updateTask(id, dto) : this.state.createTask(dto);

    request$.subscribe({
      next: (saved) => {
        this.submitting.set(false);
        this.router.navigate(['/tasks', saved.id]);
      },
      error: (err: Error) => {
        this.submitting.set(false);
        this.submitError.set(err.message);
      },
    });
  }
}
