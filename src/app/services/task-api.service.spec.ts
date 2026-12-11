import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { CreateTaskDto, Task } from '../models/task.model';
import { TaskApiService } from './task-api.service';

describe('TaskApiService', () => {
  let service: TaskApiService;
  let httpMock: HttpTestingController;

  const mockTask: Task = {
    id: 'task-1',
    title: 'Test Task',
    description: 'Description',
    status: 'todo',
    priority: 'medium',
    category: 'Testing',
    dueDate: '2026-12-30',
    assignee: 'Elena',
    tags: ['test'],
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(TaskApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should fetch tasks via GET /api/tasks', () => {
    service.getTasks().subscribe((tasks) => {
      expect(tasks).toEqual([mockTask]);
    });

    const req = httpMock.expectOne('/api/tasks');
    expect(req.request.method).toBe('GET');
    req.flush([mockTask]);
  });

  it('should create a task via POST /api/tasks', () => {
    const dto: CreateTaskDto = {
      title: 'New Task',
      description: '',
      status: 'todo',
      priority: 'high',
      category: 'Frontend',
      dueDate: '',
      assignee: '',
      tags: [],
    };

    service.createTask(dto).subscribe((created) => {
      expect(created.id).toBe('task-1');
    });

    const req = httpMock.expectOne('/api/tasks');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(dto);
    req.flush(mockTask);
  });

  it('should delete a task via DELETE /api/tasks/:id', () => {
    service.deleteTask('task-1').subscribe((res) => {
      expect(res.deleted).toBe(true);
    });

    const req = httpMock.expectOne('/api/tasks/task-1');
    expect(req.request.method).toBe('DELETE');
    req.flush({ deleted: true, id: 'task-1' });
  });
});
