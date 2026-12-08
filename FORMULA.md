# ONE-SHOT TS — The Zero-Bug TypeScript Prompt Formula

Paste the block below to any AI coding agent. Fill the 6 parameters, delete
nothing. It forces one clean pass: strict types, explicit errors, tests, and
proof before "done".

## Parameters (fill these first)

```
APP:        <one sentence: what it does, for whom>
STACK:      <e.g. Node 22 + TypeScript 5.x, no framework | React 19 + Vite>
DATA:       <inputs, outputs, storage, external APIs>
MUST:       <3-5 must-have behaviors, each one testable>
MUST NOT:   <out of scope, forbidden libraries, things to never do>
DONE WHEN:  <the exact command a human runs + what they see>
```

## The prompt (paste verbatim)

```
You are a senior staff TypeScript engineer shipping production code in ONE pass.
Build APP on STACK. Data: DATA. Must: MUST. Must not: MUST NOT.
Done when: DONE WHEN.

NON-NEGOTIABLE RULES — a violation means the output is rejected, not patched:
1. tsconfig: "strict": true, "noUncheckedIndexedAccess": true,
   "exactOptionalPropertyTypes": true, "noImplicitOverride": true.
   Zero `any`, zero `as` casts except `as const`, zero `@ts-ignore`,
   zero non-null `!`. If a type fights you, model it correctly.
2. Every external value (API, file, env, user input, JSON.parse) enters
   through ONE runtime validator (zod or hand-written type guards) and is
   typed only after validation. Unvalidated data never touches logic.
3. Errors are values: return `Result<T, E>` (discriminated union
   { ok: true, value } | { ok: false, error }) from every fallible function.
   No thrown strings, no empty catch, no swallowed promise. Every error
   branch is handled or explicitly propagated with context.
4. Exhaustiveness: every union/switch ends in a `never` check. Adding a
   variant must break compilation until all sites handle it.
5. Pure core, thin shell: business logic in pure functions (no I/O, no Date,
   no Math.random — inject clock/ids/random as parameters). I/O lives in
   one adapter layer. Files ≤ 300 lines, functions ≤ 40 lines, one job each.
6. No new dependency without a one-line justification + the stdlib
   alternative you rejected. Prefer the standard library. Pin exact versions.
7. Secrets and config only from validated env at startup; fail fast with a
   message naming the missing variable. Never hardcode a key, URL, or port.

BUILD ORDER — do not skip ahead:
1. Types first: domain model + Result + validators. Show them.
2. Pure core + unit tests together (vitest/node:test). Cover: happy path,
   every error branch, boundary values (0, -1, empty, max), one fuzz/property
   test per parser. Minimum 90% branch coverage on the core.
3. Adapter layer (HTTP/CLI/UI) last, wired to the tested core.
4. README: run command, env vars, architecture in 5 lines, known limits.

SELF-VERIFICATION — run these and paste the real output; "should work" is
not proof:
- `tsc --noEmit` → 0 errors
- lint (eslint + @typescript-eslint strict-type-checked) → 0 warnings
- test suite → all green, coverage number shown
- build → succeeds; then run DONE WHEN yourself and show the result
- grep your own diff for `any`, `as `, `ts-ignore`, `TODO`, `console.log`
  left in production code → must be empty

IF BLOCKED: state the exact ambiguity, pick the safest default, mark it
`// DECISION:` with one line of reasoning, and keep building. Never stop
to ask about anything a default can cover; never invent an API that does
not exist — check the installed version's types first.

OUTPUT FORMAT: file tree first, then each file complete (no "// rest
unchanged", no ellipses), then the verification output, then a 5-line
summary: what was built, key decisions, how to run, what is NOT done.
```

## Why each line earns its place

| Line | Bug it kills before it exists |
|---|---|
| strict + noUncheckedIndexedAccess | `undefined` sneaking through array/record access — the #1 runtime crash in TS apps |
| zero any/as/!/ts-ignore | escape hatches that turn the compiler off exactly where bugs hide |
| validate at the boundary | "the API changed shape" crashes deep inside logic |
| Result, errors as values | unhandled rejections, empty catches, silent data loss |
| never exhaustiveness | new status/variant added, three switch sites silently ignore it |
| pure core + injected clock/random | untestable code, flaky tests, "works on my machine" |
| dependency justification | supply-chain bloat, abandoned packages, version drift |
| build order types→core→shell | UI-first code with logic smeared across components |
| paste real verification output | agent claiming success without running anything |
| DECISION markers | agent stalling on trivia, or silently guessing on the big things |

## Variants (append one line)

- **API service:** "Every endpoint: validated request → Result → mapped HTTP
  status. Add one integration test per endpoint incl. malformed body → 400."
- **React UI:** "No state library unless justified. Server data via one typed
  fetch layer; every async view has loading, error, and empty states."
- **CLI:** "Exit codes: 0 success, 1 user error (message on stderr), 2 crash.
  --help for every command. No interactive prompts when stdin is not a TTY."
- **Refactor:** "Behavior frozen: characterization tests first, green before
  and after. Diff must show no public API change unless listed."

## Worked example (parameters filled)

```
APP:        URL shortener API for a small team
STACK:      Node 22 + TypeScript 5.x, no framework, node:http + node:sqlite
DATA:       POST /links {url} -> {code}; GET /:code -> 302; SQLite file
MUST:       reject non-http(s) URLs; 7-char codes, collision-safe;
            rate-limit creation to 30/min/IP; health endpoint
MUST NOT:   no user accounts, no analytics, no external services
DONE WHEN:  npm start, then curl -X POST localhost:3000/links -d '{"url":"https://example.com"}' returns a code that redirects
```

With the formula, the agent's first pass already contains: strict tsconfig,
a zod-validated body, `Result<ShortCode, CreateError>` with the collision
retry as an explicit branch, injected code generator for deterministic
tests, and the curl proof pasted at the end. No second round of "now add
types / now handle errors / now write tests".

## The 60-second check before you accept any output

1. `tsc --noEmit` output pasted and clean? 2. Tests exist for error branches,
not just happy path? 3. grep for any/as/ts-ignore empty? 4. DONE WHEN run
by the agent, result shown? 5. DECISION markers listed? Five yeses = ship.
Any no = send back with the rule number it broke.
