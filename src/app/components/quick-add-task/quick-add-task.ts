import { Component, output, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { CreateTaskDto, TaskPriority } from '../../models/task.model';
import { TranslatePipe } from '../../pipes/translate.pipe';

@Component({
  selector: 'app-quick-add-task',
  standalone: true,
  imports: [FormsModule, TranslatePipe],
  templateUrl: './quick-add-task.html',
  styleUrl: './quick-add-task.css',
})
export class QuickAddTaskComponent {
  readonly taskCreated = output<CreateTaskDto>();
  readonly submitting = signal(false);

  model = {
    title: '',
    category: 'General',
    priority: 'medium' as TaskPriority,
  };

  onSubmit(form: NgForm): void {
    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }

    this.taskCreated.emit({
      title: this.model.title.trim(),
      description: '',
      status: 'todo',
      priority: this.model.priority,
      category: this.model.category.trim(),
      dueDate: '',
      assignee: '',
      tags: [],
    });

    form.resetForm({
      title: '',
      category: 'General',
      priority: 'medium',
    });
  }
}
