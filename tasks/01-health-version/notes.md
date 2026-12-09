# Feature: 01-health-version
Flow: j-step

## Requirements
<!-- what the feature is for, in the user's words; completed as the steps say more -->
- /api/health restituisce anche la versione dell'applicazione (step 1).

## Shared — what the steps have in common
<!-- one line per capability more than one step uses: what it does, its owner (path, symbol), the contract the others see -->

## TDDAB Rules Applied
- RED is the contract: the tests say what the new code must answer, and they fail now because the symbols
  (`AppVersion`, `Health`) or the `version` field do not exist yet; a RED that passes changes its data.
- The plan decides, the executor writes: the block gives the files, the signatures and the key logic in a
  line, no test code and no bodies except the decision on the shortening.
- A block is atomic and self-sufficient: the mission carries everything a clean context needs, the intro
  says the state of the files as they are now, and the success ends with Gate, Block tests and Regression
  written out — never `@gate-final`.
- Each test at its level: the pure shortening is tested directly (no doubles of a pure function), the
  endpoint through `WebApplicationFactory<Program>`.

## Steps
<!-- one entry per step, appended; an entry is not rewritten once its block is executed -->

### Step 1 — /api/health restituisce la versione
- Asked: /api/health restituisce anche la versione dell'applicazione — la versione è il commit breve
  (7 caratteri), lo stesso nome che scripts/deploy.sh dà alla release: `{"status":"ok","version":"4b3ff0f"}`
- Touches: backend/src/Sandbox.Api/Program.cs:15 — `app.MapGet("/api/health", () => Results.Ok(new { status = "ok" }))`,
  an anonymous object; backend/tests/Sandbox.Api.Tests/TodoApiTests.cs — `Health_returns_ok` (status 200 only).
  Code navigation: lsai Ready but every query failed (Roslyn: `System.Threading.Tasks.Parallel` not found),
  vs-mcp ECONNREFUSED → grep fallback on backend/, LOW CONFIDENCE.
- Inventory:
  - read the commit the application was built from → the platform: the .NET SDK writes it into
    `AssemblyInformationalVersionAttribute` as `<version>+<full sha>` (obj/Release/net10.0/Sandbox.Api.AssemblyInfo.cs:
    `"1.0.0+4b3ff0ffa575b2691072164311b0b4017019b65b"`), read with `Assembly.GetCustomAttribute<…>()`
    (language.md §5 names it) → REUSE.
  - shorten the commit to 7 characters, "unknown" when the build carries none → in the project: grep
    `(?i)version|Assembly\w*Attribute|GetEntryAssembly` on backend/*.cs → only the PackageReference versions
    (low confidence) → WRITE, `AppVersion` in Sandbox.Api.
  - answer the health check → backend/src/Sandbox.Api/Program.cs:15 → EXTEND: its body becomes a typed record.
- Organization: nothing shared and nothing shared changes — `AppVersion` and the `Health` record are used
  by /api/health only, both in Sandbox.Api.
- Block: 01-health-version
- Checked by the user: ok ("No va bene così", before /dev:j-close)

## Status
- [ ] Closed (/dev:j-close)
