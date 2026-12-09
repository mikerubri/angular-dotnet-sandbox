import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Todo, TodoService } from './todo.service';

describe('TodoService', () => {
  let service: TodoService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(TodoService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('lists the todos from the API', () => {
    let result: Todo[] = [];
    service.list().subscribe((todos) => (result = todos));

    http.expectOne({ method: 'GET', url: '/api/todos/' }).flush([{ id: 1, title: 'A' }]);

    expect(result).toEqual([{ id: 1, title: 'A' }]);
  });

  it('posts a new todo', () => {
    service.add('B').subscribe();

    const req = http.expectOne({ method: 'POST', url: '/api/todos/' });
    expect(req.request.body).toEqual({ title: 'B' });
    req.flush({ id: 2, title: 'B' });
  });

  it('deletes a todo by id', () => {
    service.remove(3).subscribe();

    http.expectOne({ method: 'DELETE', url: '/api/todos/3' }).flush(null);
  });
});
