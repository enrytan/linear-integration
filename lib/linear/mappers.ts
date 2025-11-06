import { Config } from "@/types/config";

export function resolveProjectId(config: Config, localName: string | null | undefined): string | null {
  if (!localName) return null;
  const hit = config.projectMappings.find(m => m.localName === localName);
  return hit?.linearProjectId ?? null;
}

export function resolveIssueTypeId(config: Config, localValue: string | null | undefined): string | null {
  if (!localValue) return null;
  const hit = config.issueTypeMappings.find(m => m.localValue === localValue);
  return hit?.linearValueId ?? null;
}

export function resolveStatusId(config: Config, localValue: string | null | undefined): string | null {
  if (!localValue) return null;
  const hit = config.statusMappings.find(m => m.localValue === localValue);
  return hit?.linearValueId ?? null;
}

export function resolvePriorityNumber(config: Config, localValue: string | null | undefined): number | null {
  if (!localValue) return null;
  const hit = config.priorityMappings.find(m => m.localValue === localValue);
  if (!hit) return null;
  const n = Number(hit.linearValueId);
  return Number.isFinite(n) ? n : null;
}


