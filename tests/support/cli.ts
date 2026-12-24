import path from "node:path";
import { pathToFileURL } from "node:url";
import { describe, it } from "vitest";
import { resolveCliPath } from "../../scripts/cli-path.mjs";

export const cliPath = resolveCliPath();

const isRequired = Boolean(process.env.CI || process.env.REQUIRE_FLATRON_CLI);
const MISSING =
  "The Flatron CLI was not found. Clone it next to this repository or set FLATRON_CLI_PATH.";

export async function importCli<T>(relativePath: string): Promise<T> {
  const url = pathToFileURL(path.join(cliPath!, relativePath)).href;
  return (await import(/* @vite-ignore */ url)) as T;
}

/**
 * Tests that call the real CLI. A missing CLI is reported, and is an error
 * wherever the comparison is supposed to run.
 */
export function describeWithCli(name: string, tests: () => void) {
  if (cliPath) {
    describe(name, tests);
  } else if (isRequired) {
    describe(name, () => {
      it("finds the Flatron CLI", () => {
        throw new Error(MISSING);
      });
    });
  } else {
    console.warn(`SKIPPED "${name}": ${MISSING}`);
    describe.skip(name, tests);
  }
}
