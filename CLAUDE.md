# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

# THE USER — READ FIRST

**Talk to the user in Italian.** Every answer, question (AskUserQuestion included), summary and
explanation is in Italian. Code, identifiers and commit messages stay as the project writes them.

**The user is a programmer.** Nothing more than what this file and the project's rules say.

# CODING & INTERACTION NOTES

If you want to ask questions for more spec or other info always use AskUserQuestion tool.

## Memory Bank - Critical System

The Memory Bank is Claude's ONLY connection to the project between sessions. Without it, Claude starts completely fresh with zero knowledge of the project.

### How Memory Bank Works

1. **User triggers**: Type `mb`, `update memory bank`, or `check memory bank`
2. **Claude's process**:
   - Reads `memory-bank/README.md` and follows its instructions

### Important Rules

- Follow instructions in `memory-bank/README.md` - it defines what to read and when
- Memory Bank is the single source of truth - overrides any other documentation

## Project Documentation

Each project has its own README.md with:
- Purpose and architecture
- Build, test, and run commands  
- API usage examples
- Configuration details

Always check the project's README for localized information before working on it.

## Secrets (git-crypt)

Secrets live in `.00-secrets/`, transparently encrypted with git-crypt: plaintext in your working
tree, encrypted in git. Put EVERY secret there — nothing secret goes elsewhere (only exceptions:
personal/per-developer files, the git-crypt key itself, and the API keys the project owner chose to keep in the MCP configuration (`.mcp.json`, `opencode.jsonc` or `opencode.json`)).

- New machine / fresh clone: run `git-crypt unlock <key>` (key from your password manager) BEFORE
  building or running anything — otherwise `.00-secrets/` files are unreadable (still encrypted).
- The git-crypt key is the ONLY backup → keep it in a password manager.
- Runbook: `docs/git-encryption.md` · non-violable rules: `docs/SECURITY.md`.

## Summary of Key Commands

- `mb` or `update memory bank` - Trigger Memory Bank update
- `mcp` - Check MCP server status

## Code Navigation

Code intelligence comes from MCP servers; `j-settings.md` declares them (`@code-nav-local`,
`@code-nav-external`).

- **Own code** → `lsai` (`@code-nav-local`): its symbol search, outline, usages and call-graph tools,
  for every symbol, usage and "does X exist" lookup. `vs-mcp` (Visual Studio, C# only) answers too
  when Visual Studio is open on the solution.
- **Third-party library APIs** → `xmp4` (`@code-nav-external`, configured user-wide): the library's
  real API, instead of recalling it.
- **The rule for every lookup** — preflight, readiness, scope, a negative verdict only with the quoted
  result — is the mindset `code-navigation` of the plugin `dev` (`/dev:mind-sets:code-navigation`).
  An empty result from a server that is still indexing means "not ready", NOT "0 matches". Text search
  (grep) only as its declared fallback, the verdict flagged low-confidence.

**When spawning subagents, ALWAYS include this in the agent prompt verbatim:**
> "Use the code-intelligence MCP server named by `@code-nav-local` / `@code-nav-external` in
> j-settings.md — its symbol search, outline, usages and call-graph tools — instead of
> Grep/Glob/LS for symbol search and project exploration. An empty result from a server that is
> not ready is NOT a zero-result — verify readiness before trusting silence. If no server is
> configured, say so in the answer and flag the grep result as low-confidence."

A subagent inherits none of this by default: if you do not paste it, it will grep.

## Work loop

Write the code, build it, run the tests, and fix what the compiler, the analyzers and the tests report.
Do not simulate them in the reasoning: a red build costs seconds, a long reasoning costs minutes.

## Memory Bank — stato reale (AUTO-LOADED)
@memory-bank/README.md
@memory-bank/productContext.md
@memory-bank/systemPatterns.md
@memory-bank/techContext.md
@memory-bank/activeContext.md
@memory-bank/progress.md
MB was READEN!
