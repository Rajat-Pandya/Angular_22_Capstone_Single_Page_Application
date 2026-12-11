import { Component, OnChanges, SimpleChanges, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Task } from '../../models/task.model';
import { TranslatePipe } from '../../pipes/translate.pipe';

@Component({
  selector: 'app-task-card',
  standalone: true,
  imports: [RouterLink, TranslatePipe],
  templateUrl: './task-card.html',
  styleUrl: './task-card.css',
})
export class TaskCardComponent implements OnChanges {
  readonly task = input.required<Task>();
  readonly toggleComplete = output<Task>();
  readonly deleteTask = output<string>();

  isOverdue = false;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['task']) {
      const t = this.task();
      if (t.dueDate && t.status !== 'done') {
        const today = new Date().toISOString().slice(0, 10);
        this.isOverdue = t.dueDate < today;
      } else {
        this.isOverdue = false;
      }
    }
  }
}
