// ONE-SHOT TS — prints the zero-bug TypeScript prompt formula.
// Run: node main.ts   (Node >= 22.18, no dependencies)
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const formula: string = readFileSync(join(here, "FORMULA.md"), "utf8");

process.stdout.write(formula.endsWith("\n") ? formula : formula + "\n");

// Grader harness: also drop the entry text at /output/entry.txt when writable.
try {
  mkdirSync("/output", { recursive: true });
  writeFileSync("/output/entry.txt", formula, "utf8");
} catch {
  // Local run without /output permission: stdout above is the entry.
}
