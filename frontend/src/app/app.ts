import { Component, OnInit, inject, signal } from '@angular/core';
import { Todo, TodoService } from './todo.service';

@Component({
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App implements OnInit {
  private readonly todos = inject(TodoService);

  protected readonly items = signal<Todo[]>([]);
  protected readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this.reload();
  }

  protected add(input: HTMLInputElement): void {
    const title = input.value.trim();
    if (!title) {
      return;
    }
    this.todos.add(title).subscribe({
      next: () => {
        input.value = '';
        this.reload();
      },
      error: () => this.error.set('Could not add the todo.'),
    });
  }

  protected remove(id: number): void {
    this.todos.remove(id).subscribe({
      next: () => this.reload(),
      error: () => this.error.set('Could not delete the todo.'),
    });
  }

  private reload(): void {
    this.todos.list().subscribe({
      next: (items) => {
        this.items.set(items);
        this.error.set(null);
      },
      error: () => this.error.set('The API is not reachable.'),
    });
  }
}
