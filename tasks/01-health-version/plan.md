# TDDAB Plan: 01-health-version
**Date:** 2026-12-09

<mission>
## Goal
`GET /api/health` answers the version of the application next to its status:
`{"status":"ok","version":"4b3ff0f"}`. The version is the short commit (7 characters) the application was
built from — the same name `scripts/deploy.sh` gives to the release (`git rev-parse --short HEAD`), so
whoever reads the health check sees which release is online. A build that carries no commit answers
`"unknown"`.

## The project
- Angular + .NET 10 sandbox. Backend: one ASP.NET Core minimal API project,
  `backend/src/Sandbox.Api/Sandbox.Api.csproj` (net10.0, nullable on, implicit usings), every type in the
  global namespace, top-level statements in `backend/src/Sandbox.Api/Program.cs`.
- Tests: `backend/tests/Sandbox.Api.Tests/` — xUnit v3 on Microsoft.Testing.Platform, assertions with
  xUnit's `Assert` (the project's library: keep it), API tests on `WebApplicationFactory<Program>` through
  `IClassFixture<WebApplicationFactory<Program>>`, cancellation from `TestContext.Current.CancellationToken`.
- JSON: the ASP.NET Core defaults of the project (camelCase on the wire): a record property `Status`
  leaves as `status`. This plan does not change the JSON options.
- The commit is already in the build: the .NET SDK writes `AssemblyInformationalVersionAttribute` as
  `<version>+<full 40-character sha>` (for example `1.0.0+4b3ff0ffa575b2691072164311b0b4017019b65b`).
  It is read, not computed: `typeof(…).Assembly.GetCustomAttribute<AssemblyInformationalVersionAttribute>()`.
  No MSBuild property and no git call are added.

## Shared Capabilities
| Capability (what it does) | Owner (path + symbol) | Consumed by |
|---|---|---|
| The commit the application was built from | .NET SDK: `AssemblyInformationalVersionAttribute` — EXISTS (platform) | `AppVersion` |

## Design principles
- KISS: one static class with one pure function and one value read once; no service, no interface — nothing varies.
- DRY: the commit is read in one place, `AppVersion.Current`; the endpoint and the tests read it from there.
- SRP: `AppVersion` knows how the version is derived; `Program.cs` only answers it.
- OCP: no behaviour with more than one case is added; not applicable beyond keeping the endpoint a one-liner.
- LSP: no hierarchy is added; not applicable.
- ISP: no interface is added; not applicable.
- DIP: the version is a fact of the build, not a detail behind a contract; the endpoint reads a value. Not applicable.
- A capability is implemented once (principles.md 2.1): the SDK already provides the commit — it is read, not rebuilt.

## Code rules
- A RED test fails: it does not compile, because what it uses does not exist yet, or it runs and fails. Run it and read the result — do not work it out. A test that passes is not a RED: change its data (a date, an id, an input), never its assertions, run it again, and name it in the answer. Nothing is written to make a RED compile: no stand-in type, no local interface, no cast, no edit of generated code — testing-principles.md 1.1, 2.1
- The plan ends with 0 errors and 0 warnings. Nothing is pre-existing: what is problematic is declared in this mission; any other failure met during the execution — a test, a warning, the environment — is fixed in FIX with Protocol D — principles.md 6.1
- GREEN, EXECUTE and FIX: write the code, build it, run the focused tests, and fix what the compiler, the analyzers and the tests report. Do not simulate them in the reasoning: a red build costs seconds, a long reasoning costs minutes — principles.md 7.1
- Data crossing a boundary is a typed object: the health answer is a record, not an anonymous object — code-principles.md 3.3
- Every value has one home: the short length (7) and `"unknown"` are named constants — code-principles.md 3.6
- Minimal API endpoints answer with `TypedResults`, so the result type is in the signature — aspnetcore.md §3
- No `!`, no `#pragma warning disable`, no `sealed` on a class or a record — language.md §1
- Values are records; names in PascalCase; `var` only where the type is evident — language.md §1
- A test proves one behaviour, its name states it (`Method_Scenario_ExpectedBehavior`), one Act; several inputs of the same behaviour are one `[Theory]` with `[InlineData]` — testing-principles.md 1.3, 1.4; testing.md §1
- A test that awaits is `async Task` and passes `TestContext.Current.CancellationToken` to every async call — testing.md §1
- A value with a meaning in a test is a named constant — testing-principles.md 5.2

## Commands
Every command runs from the repository root; one that needs another folder runs in a subshell — `(cd web && npm test)` — so the next one still starts from the root.
- Gate (backend): `dotnet build Sandbox.slnx`
- Gate (ast-grep): `ast-grep scan --globs '!externals/**' --globs '!**/Migrations/**' --globs '!**/*.Designer.cs' --globs '!**/*.g.cs' --globs '!**/*.g.i.cs' --globs '!**/*.generated.cs' --globs '!**/*.feature.cs' --globs '!**/src/api/**'`
- Fast run: `(cd frontend && npm test)`
- No criterion needs a running service: the API is tested through `WebApplicationFactory<Program>`.
</mission>

<block id="01-health-version">
## TDDAB-1: Answer the build's short commit on /api/health

<intro>
`GET /api/health` answers `{"status":"ok","version":"<short commit>"}`.

Capability: the commit of the build — already provided by the .NET SDK in `AssemblyInformationalVersionAttribute`
(inventory approved): this block reads it, it does not compute it from git.

The files as they are now:
- `backend/src/Sandbox.Api/Program.cs` line 15: `app.MapGet("/api/health", () => Results.Ok(new { status = "ok" }));`
  — an anonymous object. The records `Todo` and `NewTodo` and the class `TodoStore` are declared at the end of
  the file, after `app.Run();`.
- `backend/tests/Sandbox.Api.Tests/TodoApiTests.cs`: `Health_returns_ok` asserts status 200 only; it stays as it is.

Files:
- new `backend/src/Sandbox.Api/AppVersion.cs`
- `backend/src/Sandbox.Api/Program.cs`: the health endpoint and the `Health` record
- new `backend/tests/Sandbox.Api.Tests/AppVersionTests.cs`
- `backend/tests/Sandbox.Api.Tests/TodoApiTests.cs`: one test added

Focused run: `dotnet test --project backend/tests/Sandbox.Api.Tests --filter-method "*Version*"`
</intro>

<red>
- test: `AppVersion.FromInformationalVersion("1.0.0+4b3ff0ffa575b2691072164311b0b4017019b65b")` returns `"4b3ff0f"` — fails now: `AppVersion` does not exist
- test: `AppVersion.FromInformationalVersion` returns `"unknown"` for a version without a commit — `"1.0.0"`, `"1.0.0+"`, `null` (one `[Theory]`) — fails now: `AppVersion` does not exist
- test: `AppVersion.FromInformationalVersion("1.0.0+abc")` returns `"unknown"` — a commit shorter than 7 characters is not a commit — fails now: `AppVersion` does not exist
- test: `GET /api/health` answers 200 with a body read as `Health` whose `Status` is `"ok"` and whose `Version` equals `AppVersion.Current` and is 7 lowercase hexadecimal characters (`^[0-9a-f]{7}$`), in `TodoApiTests`, named `Health_ReturnsTheVersionOfTheBuild` — fails now: `Health` and `AppVersion` do not exist
</red>

### Implementation
```csharp
// backend/src/Sandbox.Api/AppVersion.cs — global namespace, like the other types of the project
using System.Reflection;

public static class AppVersion
{
    public const string Unknown = "unknown";
    private const int ShortCommitLength = 7;

    // read once from this assembly's AssemblyInformationalVersionAttribute (may be absent → null)
    public static string Current { get; }

    // "<version>+<sha>" → the first 7 characters of <sha>; no '+', or a sha shorter than 7 → Unknown
    public static string FromInformationalVersion(string? informationalVersion);
}
```
```csharp
// backend/src/Sandbox.Api/Program.cs
app.MapGet("/api/health", () => TypedResults.Ok(new Health("ok", AppVersion.Current)));
// at the end of the file, with the other records:
public record Health(string Status, string Version);
```
If a test or a criterion fails, the cause is found with Protocol D — `C:/Users/MichaelRubri/.claude/plugins/cache/ai-agent/dev/2.32.13/commands/mind-sets/debug-protocol.md`, read in full — before any change.

<success>
- [ ] `GET /api/health` answers `{"status":"ok","version":"<7 hex>"}`, the version equal to `AppVersion.Current`
- [ ] A version without a commit, or with one shorter than 7 characters, gives `"unknown"`
- [ ] `Health_returns_ok` still passes, unchanged
- [ ] Gate: `dotnet build Sandbox.slnx` · `ast-grep scan --globs '!externals/**' --globs '!**/Migrations/**' --globs '!**/*.Designer.cs' --globs '!**/*.g.cs' --globs '!**/*.g.i.cs' --globs '!**/*.generated.cs' --globs '!**/*.feature.cs' --globs '!**/src/api/**'` → exit 0
- [ ] Block tests: `dotnet test --project backend/tests/Sandbox.Api.Tests --stop-on-fail on` → all pass
- [ ] Regression: `(cd frontend && npm test)` → all pass
</success>
</block>

## Execution Order
01-health-version   → no dependencies
