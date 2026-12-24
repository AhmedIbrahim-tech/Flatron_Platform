import { toast } from "sonner";
import { buildManifestJson } from "./capabilities";
import type { StackConfiguration } from "./types";

export function downloadManifest(config: StackConfiguration): void {
  const url = URL.createObjectURL(
    new Blob([buildManifestJson(config)], { type: "application/json" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = ".fullstack-app.json";
  link.click();
  URL.revokeObjectURL(url);
  toast.success("Manifest downloaded");
}
