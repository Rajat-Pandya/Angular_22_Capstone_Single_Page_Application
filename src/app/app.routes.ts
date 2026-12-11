import { Routes } from '@angular/router';
import { NotFoundComponent } from './components/not-found/not-found';
import { TaskDetailComponent } from './components/task-detail/task-detail';
import { TaskFormComponent } from './components/task-form/task-form';
import { TaskListComponent } from './components/task-list/task-list';

export const routes: Routes = [
  { path: '', redirectTo: 'tasks', pathMatch: 'full' },
  { path: 'tasks', component: TaskListComponent, title: 'Tasks — TaskFlow' },
  { path: 'tasks/new', component: TaskFormComponent, title: 'New Task — TaskFlow' },
  { path: 'tasks/:id', component: TaskDetailComponent, title: 'Task Details — TaskFlow' },
  { path: 'tasks/:id/edit', component: TaskFormComponent, title: 'Edit Task — TaskFlow' },
  { path: '**', component: NotFoundComponent, title: '404 — TaskFlow' },
];
