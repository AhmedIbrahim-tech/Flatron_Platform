/**
 * Generates every stack in tests/fixtures/stacks.ts with the real CLI and
 * records the manifest and file list. The preview tests compare against these
 * recordings, so run this after changing the CLI's output.
 *
 * Usage: npm run fixtures:capture [-- <stack id>...]
 * FLATRON_CLI_PATH selects the CLI checkout (default: ../flatron).
 * FLATRON_FIXTURE_DIR keeps the generated projects there for inspection.
 */
import { spawn } from "node:child_process";
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { createServer } from "vite";
import { resolveCliPath } from "./cli-path.mjs";

const CONCURRENCY = 3;
const SKIPPED_DIRECTORIES = new Set(["node_modules", "bin", "obj", ".git", ".next", ".angular"]);
/** Deep enough for every previewed path, shallow enough to keep files small. */
const MAX_DEPTH = 5;

const root = path.resolve(import.meta.dirname, "..");
const outputDir = path.join(root, "tests/fixtures/generated");
const cliPath = resolveCliPath();
if (!cliPath) {
  console.error("The Flatron CLI was not found. Set FLATRON_CLI_PATH.");
  process.exit(1);
}

async function listFiles(directory, prefix = "") {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map((entry) => {
      const relative = `${prefix}${entry.name}`;
      if (!entry.isDirectory()) return [relative];
      if (SKIPPED_DIRECTORIES.has(entry.name)) return [];
      return listFiles(path.join(directory, entry.name), `${relative}/`);
    }),
  );
  return nested.flat();
}

function run(args, cwd) {
  return new Promise((resolve, reject) => {
    const child = spawn(
      process.execPath,
      [path.join(cliPath, "bin/flatron.js"), ...args],
      { cwd, stdio: ["ignore", "pipe", "pipe"] },
    );
    let output = "";
    child.stdout.on("data", (chunk) => (output += chunk));
    child.stderr.on("data", (chunk) => (output += chunk));
    child.on("error", reject);
    child.on("close", (code) =>
      code === 0 ? resolve() : reject(new Error(`exit code ${code}\n${output.slice(-3000)}`)),
    );
  });
}

const vite = await createServer({
  root,
  server: { middlewareMode: true, hmr: false, ws: false },
  appType: "custom",
  logLevel: "error",
});
const { FIXTURE_STACKS } = await vite.ssrLoadModule("/tests/fixtures/stacks.ts");
const { buildCliArgs } = await vite.ssrLoadModule(
  "/src/features/stack-builder/capabilities.ts",
);
await vite.close();

const selected = process.argv.slice(2);
const queue = Object.entries(FIXTURE_STACKS).filter(
  ([id]) => selected.length === 0 || selected.includes(id),
);
const keepDir = process.env.FLATRON_FIXTURE_DIR;
const workDir = keepDir ?? (await mkdtemp(path.join(tmpdir(), "flatron-fixtures-")));
let failures = 0;

async function worker() {
  for (let next = queue.shift(); next; next = queue.shift()) {
    const [id, config] = next;
    const cwd = path.join(workDir, id);
    const args = buildCliArgs(config);
    try {
      await mkdir(cwd, { recursive: true });
      await run(args, cwd);
      const project = path.join(cwd, config.projectName);
      const manifest = JSON.parse(
        await readFile(path.join(project, ".fullstack-app.json"), "utf8"),
      );
      const paths = [
        ...new Set(
          (await listFiles(project)).map((file) =>
            file.split("/").slice(0, MAX_DEPTH).join("/"),
          ),
        ),
      ].sort();
      await writeFile(
        path.join(outputDir, `${id}.json`),
        `${JSON.stringify({ args, manifest, paths }, null, 1)}\n`,
      );
      console.log(`captured ${id}`);
    } catch (error) {
      failures += 1;
      console.error(`FAILED ${id}: ${error.message}`);
    }
  }
}

await mkdir(outputDir, { recursive: true });
await Promise.all(Array.from({ length: CONCURRENCY }, worker));
if (!keepDir) await rm(workDir, { recursive: true, force: true });
process.exit(failures > 0 ? 1 : 0);
