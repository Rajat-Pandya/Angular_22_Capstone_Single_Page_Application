import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CreateTaskDto, Task } from '../../models/task.model';
import { TranslatePipe } from '../../pipes/translate.pipe';
import { TaskStateService } from '../../services/task-state.service';
import { QuickAddTaskComponent } from '../quick-add-task/quick-add-task';
import { TaskCardComponent } from '../task-card/task-card';
import { TaskFilterBarComponent } from '../task-filter-bar/task-filter-bar';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [
    RouterLink,
    TranslatePipe,
    QuickAddTaskComponent,
    TaskFilterBarComponent,
    TaskCardComponent,
  ],
  templateUrl: './task-list.html',
  styleUrl: './task-list.css',
})
export class TaskListComponent implements OnInit {
  readonly state = inject(TaskStateService);

  ngOnInit(): void {
    if (this.state.tasks().length === 0) {
      this.state.loadTasks();
    }
  }

  onQuickAdd(dto: CreateTaskDto): void {
    this.state.createTask(dto).subscribe();
  }

  onToggleComplete(task: Task): void {
    this.state.toggleTaskStatus(task);
  }

  onDeleteTask(id: string): void {
    this.state.deleteTask(id).subscribe();
  }
}
