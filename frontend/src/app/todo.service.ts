import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

export interface Todo {
  id: number;
  title: string;
}

@Injectable({ providedIn: 'root' })
export class TodoService {
  private readonly http = inject(HttpClient);
  private readonly url = '/api/todos/';

  list(): Observable<Todo[]> {
    return this.http.get<Todo[]>(this.url);
  }

  add(title: string): Observable<Todo> {
    return this.http.post<Todo>(this.url, { title });
  }

  remove(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}${id}`);
  }
}
