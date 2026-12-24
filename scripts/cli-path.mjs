import { existsSync } from "node:fs";
import path from "node:path";

/** The CLI checkout: FLATRON_CLI_PATH, or `flatron` next to this repository. */
export function resolveCliPath() {
  const candidate = path.resolve(
    process.env.FLATRON_CLI_PATH ||
      path.join(import.meta.dirname, "../../flatron"),
  );
  return existsSync(path.join(candidate, "bin/flatron.js")) ? candidate : null;
}
