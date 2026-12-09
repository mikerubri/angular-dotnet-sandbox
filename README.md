# angular-dotnet-sandbox

Small Angular + .NET 10 project for trying out the `dev` plugin of
[ai-agent-plugin](https://github.com/0ics-srls/ai-agent-plugin).

A todo list: an ASP.NET Core minimal API keeps the todos in memory, an Angular app shows them.

| Folder | Content |
|---|---|
| `backend/src/Sandbox.Api` | .NET 10 minimal API: `GET/POST /api/todos`, `DELETE /api/todos/{id}` |
| `backend/tests/Sandbox.Api.Tests` | xUnit v3 integration tests (`WebApplicationFactory`) |
| `frontend` | Angular 22 app (standalone, zoneless, Vitest) |

## Requirements

- .NET SDK 10
- Node.js 22 or later

## Run

```
dotnet run --project backend/src/Sandbox.Api      # API on http://localhost:5094
cd frontend && npm install && npm start            # app on http://localhost:4200, /api proxied to the API
```

## Test and build

```
dotnet test --solution Sandbox.slnx
cd frontend && npx ng test --watch=false && npx ng build
```
