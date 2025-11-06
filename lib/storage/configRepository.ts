import path from "path";
import fs from "fs/promises";
import { Config, defaultConfig } from "@/types/config";

const DATA_DIR = path.join(process.cwd(), "data");
const CONFIG_PATH = path.join(DATA_DIR, "config.json");

async function pathExists(targetPath: string): Promise<boolean> {
  try {
    await fs.stat(targetPath);
    return true;
  } catch {
    return false;
  }
}

async function ensureDataDir(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

async function initConfigIfMissing(): Promise<void> {
  if (!(await pathExists(CONFIG_PATH))) {
    await ensureDataDir();
    await fs.writeFile(
      CONFIG_PATH,
      JSON.stringify(defaultConfig, null, 2),
      "utf-8"
    );
  }
}

function isString(value: unknown): value is string {
  return typeof value === "string";
}

function isArray<T>(value: unknown, predicate: (v: unknown) => v is T): value is T[] {
  return Array.isArray(value) && value.every(predicate);
}

function isOptionMapping(value: unknown): value is { localValue: string; linearValueId: string } {
  return (
    typeof value === "object" &&
    value !== null &&
    isString((value as any).localValue) &&
    isString((value as any).linearValueId)
  );
}

function isProjectMapping(value: unknown): value is { localName: string; linearProjectId: string } {
  return (
    typeof value === "object" &&
    value !== null &&
    isString((value as any).localName) &&
    isString((value as any).linearProjectId)
  );
}

// Coerces a loosely-typed object into a valid Config by filling defaults
function normalizeConfig(maybe: any): Config {
  const base: Config = { ...defaultConfig };

  base.apiKey = isString(maybe?.apiKey) ? maybe.apiKey : "";
  base.teamId = isString(maybe?.teamId) ? maybe.teamId : "";

  base.projectMappings = isArray(maybe?.projectMappings, isProjectMapping)
    ? maybe.projectMappings
    : [];

  base.issueTypeMappings = isArray(maybe?.issueTypeMappings, isOptionMapping)
    ? maybe.issueTypeMappings
    : [];

  base.statusMappings = isArray(maybe?.statusMappings, isOptionMapping)
    ? maybe.statusMappings
    : [];

  base.priorityMappings = isArray(maybe?.priorityMappings, isOptionMapping)
    ? maybe.priorityMappings
    : [];

  return base;
}

/**
 * Reads the JSON config from disk, creating it with defaults if missing.
 * If the file exists but contains invalid JSON, the invalid file is backed up
 * and a fresh default is written.
 */
export async function getConfig(): Promise<Config> {
  await initConfigIfMissing();

  try {
    const content = await fs.readFile(CONFIG_PATH, "utf-8");
    const parsed = JSON.parse(content);
    return normalizeConfig(parsed);
  } catch (error: any) {
    // If parse error, back up the invalid file and reset
    if (error instanceof SyntaxError || String(error?.code || "").includes("ENOENT") === false) {
      try {
        if (await pathExists(CONFIG_PATH)) {
          const backupName = `config.invalid-${Date.now()}.json`;
          await fs.rename(CONFIG_PATH, path.join(DATA_DIR, backupName));
        }
      } catch {
        // ignore backup failures
      }
    }
    await fs.writeFile(CONFIG_PATH, JSON.stringify(defaultConfig, null, 2), "utf-8");
    return { ...defaultConfig };
  }
}

/**
 * Writes the provided config to disk, ensuring the directory exists.
 */
export async function saveConfig(updated: Config): Promise<void> {
  await ensureDataDir();
  const normalized = normalizeConfig(updated);
  await fs.writeFile(CONFIG_PATH, JSON.stringify(normalized, null, 2), "utf-8");
}

export const ConfigPaths = {
  dataDir: DATA_DIR,
  configPath: CONFIG_PATH,
};


