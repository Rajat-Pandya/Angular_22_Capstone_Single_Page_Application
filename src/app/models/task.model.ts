export type TaskStatus = 'todo' | 'in-progress' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high';
export type TaskSortBy = 'newest' | 'dueDate' | 'priority';

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  category: string;
  dueDate: string;
  assignee: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateTaskDto {
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  category: string;
  dueDate: string;
  assignee: string;
  tags: string[];
}

export type UpdateTaskDto = Partial<CreateTaskDto>;

export interface TaskFilter {
  q: string;
  status: TaskStatus | 'all';
  priority: TaskPriority | 'all';
  sortBy: TaskSortBy;
}

export interface TaskStats {
  total: number;
  todo: number;
  inProgress: number;
  done: number;
  highPriority: number;
}
