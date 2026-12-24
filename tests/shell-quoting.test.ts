import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import {
  buildFeatureCliArgs,
  buildFeatureCliCommand,
  DEFAULT_FEATURE,
  validateLabel,
} from "@/features/features/command-builder";
import type { Shell } from "@/features/features/shell";
import type { FeatureDefinition } from "@/features/features/types";

const LABELS = [
  "Product",
  "Order $(echo injected) `echo injected` $HOME $env:USERNAME",
  "It's 100% safe & sound; echo injected | echo injected",
  "Curly \u2019quotes\u2018 and \u201Cdouble\u201D ones",
  "!history ^caret %PATH% #hash *glob? {a,b} ~ [x]",
  "منتج جديد",
];

const features: [string, FeatureDefinition][] = [
  ["the default feature", DEFAULT_FEATURE],
  ...LABELS.map((label): [string, FeatureDefinition] => [
    `the label ${label}`,
    { ...DEFAULT_FEATURE, labels: { enSingular: label, arPlural: label } },
  ]),
];

function findOnPath(...names: string[]): string | undefined {
  const lookup = process.platform === "win32" ? "where" : "which";
  for (const name of names) {
    const { status, stdout } = spawnSync(lookup, [name], { encoding: "utf8" });
    if (status === 0) return stdout.split(/\r?\n/)[0];
  }
}

function findBash(): string | undefined {
  if (process.platform !== "win32") return findOnPath("bash");
  const git = findOnPath("git");
  if (!git) return undefined;
  return ["../bin/bash.exe", "../../bin/bash.exe"]
    .map((relative) => path.resolve(path.dirname(git), relative))
    .find((candidate) => existsSync(candidate));
}

const dir = mkdtempSync(path.join(tmpdir(), "flatron-shell-"));
const recorder = path.join(dir, "record.cjs").replaceAll("\\", "/");
const output = path.join(dir, "args.json");
writeFileSync(
  recorder,
  'require("fs").writeFileSync(process.env.ARGS_FILE, JSON.stringify(process.argv.slice(2)));',
);

afterAll(() => rmSync(dir, { recursive: true }));

const SCRIPTS: Record<
  Shell,
  { file: string; wrap: (command: string) => string; args: string[] }
> = {
  bash: {
    file: "command.sh",
    wrap: (command) => `npx() { node "${recorder}" "$@"; }\n${command}\n`,
    args: [],
  },
  powershell: {
    file: "command.ps1",
    wrap: (command) => `\uFEFFfunction npx { & node "${recorder}" @args }\n${command}\n`,
    args: ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File"],
  },
};

describe.each<[Shell, string | undefined]>([
  ["bash", findBash()],
  ["powershell", findOnPath("powershell", "pwsh")],
])("%s", (shell, executable) => {
  if (!executable) {
    console.warn(`SKIPPED ${shell} quoting tests: ${shell} is not installed.`);
  }

  it.runIf(executable).each(features)("receives %s unchanged", (_name, feature) => {
    for (const label of Object.values(feature.labels ?? {})) {
      expect(validateLabel(label)).toBeUndefined();
    }
    const { file, wrap, args } = SCRIPTS[shell];
    writeFileSync(path.join(dir, file), wrap(buildFeatureCliCommand(feature, shell)));

    execFileSync(executable!, [...args, file], {
      cwd: dir,
      env: { ...process.env, ARGS_FILE: output },
      stdio: "pipe",
    });

    expect(JSON.parse(readFileSync(output, "utf8"))).toEqual([
      "flatron",
      "create",
      "feature",
      ...buildFeatureCliArgs(feature),
    ]);
  }, 30_000);
});
