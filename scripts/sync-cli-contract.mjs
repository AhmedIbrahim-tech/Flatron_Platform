/**
 * Updates src/contract/cli-contract.json from the Flatron CLI.
 * With --check it only reports whether the snapshot is current.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { resolveCliPath } from "./cli-path.mjs";

const target = path.resolve(import.meta.dirname, "../src/contract/cli-contract.json");
const cliPath = resolveCliPath();
if (!cliPath) {
  console.error("The Flatron CLI was not found. Set FLATRON_CLI_PATH.");
  process.exit(1);
}

const contract = JSON.parse(
  execFileSync(process.execPath, [path.join(cliPath, "scripts/export-contract.js")], {
    encoding: "utf8",
  }),
);
const text = `${JSON.stringify(contract, null, 2)}\n`;

if (process.argv.includes("--check")) {
  const current = readFileSync(target, "utf8").replaceAll("\r\n", "\n");
  if (current !== text) {
    console.error("cli-contract.json is out of date. Run npm run contract:sync.");
    process.exit(1);
  }
  console.log("cli-contract.json is current.");
} else {
  mkdirSync(path.dirname(target), { recursive: true });
  writeFileSync(target, text);
  console.log(`Synced the contract of flatron ${contract.cliVersion}.`);
}
