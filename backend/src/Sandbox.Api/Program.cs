using System.Collections.Concurrent;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddOpenApi();
builder.Services.AddSingleton<TodoStore>();

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.MapGet("/api/health", () => TypedResults.Ok(new Health("ok", AppVersion.Current)));

var todos = app.MapGroup("/api/todos");

todos.MapGet("/", (TodoStore store) => store.All());

todos.MapPost("/", (NewTodo input, TodoStore store) =>
{
    if (string.IsNullOrWhiteSpace(input.Title))
    {
        return Results.ValidationProblem(new Dictionary<string, string[]>
        {
            ["title"] = ["Title is required."]
        });
    }

    var todo = store.Add(input.Title.Trim());
    return Results.Created($"/api/todos/{todo.Id}", todo);
});

todos.MapDelete("/{id:int}", (int id, TodoStore store) =>
    store.Remove(id) ? Results.NoContent() : Results.NotFound());

app.Run();

public record Todo(int Id, string Title);

public record NewTodo(string? Title);

public record Health(string Status, string Version);

public class TodoStore
{
    private readonly ConcurrentDictionary<int, Todo> _items = new();
    private int _nextId;

    public IReadOnlyList<Todo> All() => _items.Values.OrderBy(t => t.Id).ToList();

    public Todo Add(string title)
    {
        var todo = new Todo(Interlocked.Increment(ref _nextId), title);
        _items[todo.Id] = todo;
        return todo;
    }

    public bool Remove(int id) => _items.TryRemove(id, out _);
}
