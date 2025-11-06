import { NextResponse } from "next/server";
import { getConfig, saveConfig } from "@/lib/storage/configRepository";
import { Config } from "@/types/config";

export async function GET() {
  try {
    const cfg = await getConfig();
    return NextResponse.json(cfg);
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? "Failed to read config" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const incoming = (await request.json()) as Partial<Config>;
    const current = await getConfig();
    const updated: Config = {
      ...current,
      apiKey: incoming.apiKey ?? current.apiKey,
      teamId: incoming.teamId ?? current.teamId,
      projectMappings: incoming.projectMappings ?? current.projectMappings,
      issueTypeMappings: incoming.issueTypeMappings ?? current.issueTypeMappings,
      statusMappings: incoming.statusMappings ?? current.statusMappings,
      priorityMappings: incoming.priorityMappings ?? current.priorityMappings,
    };
    await saveConfig(updated);
    return NextResponse.json(updated);
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? "Failed to save config" }, { status: 400 });
  }
}


