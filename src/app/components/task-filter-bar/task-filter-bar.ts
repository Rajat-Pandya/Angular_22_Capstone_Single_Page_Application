import { Component, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TaskFilter, TaskPriority, TaskSortBy, TaskStatus } from '../../models/task.model';
import { TranslatePipe } from '../../pipes/translate.pipe';

@Component({
  selector: 'app-task-filter-bar',
  standalone: true,
  imports: [FormsModule, TranslatePipe],
  templateUrl: './task-filter-bar.html',
  styleUrl: './task-filter-bar.css',
})
export class TaskFilterBarComponent {
  readonly filter = input.required<TaskFilter>();
  readonly filterChange = output<Partial<TaskFilter>>();
  readonly resetFilters = output<void>();

  onSearchChange(q: string): void {
    this.filterChange.emit({ q });
  }

  onStatusChange(status: TaskStatus | 'all'): void {
    this.filterChange.emit({ status });
  }

  onPriorityChange(priority: TaskPriority | 'all'): void {
    this.filterChange.emit({ priority });
  }

  onSortChange(sortBy: TaskSortBy): void {
    this.filterChange.emit({ sortBy });
  }
}
