import { readFile } from "node:fs/promises";
import { join } from "node:path";

// Server-only helpers to read synced asset files from web/public at build time.
// (Asset web paths look like "/assets/<slug>/spec.md".)

function toAbsolute(webPath: string): string {
  return join(process.cwd(), "public", webPath.replace(/^\/+/, ""));
}

export async function readPublicText(webPath: string): Promise<string | null> {
  try {
    return await readFile(toAbsolute(webPath), "utf8");
  } catch {
    return null;
  }
}
