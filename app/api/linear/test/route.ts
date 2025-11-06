import { NextResponse } from "next/server";
import { getConfig, saveConfig } from "@/lib/storage/configRepository";
import { getTeamInfo, testViewer, VIEWER_QUERY, TEAM_QUERY } from "@/lib/linear/queries";
import { createGraphQLSnippet } from "@/lib/linear/graphqlUtils";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { apiKey?: string; teamId?: string };
    if (!body?.apiKey || !body?.teamId) {
      return NextResponse.json({ error: "apiKey and teamId are required" }, { status: 400 });
    }

    // Save to config first
    const current = await getConfig();
    await saveConfig({ ...current, apiKey: body.apiKey, teamId: body.teamId });

    // Test calls
    const viewer = await testViewer(body.apiKey);
    const team = await getTeamInfo(body.apiKey, body.teamId);

    const graphql = [
      createGraphQLSnippet({ name: "Viewer", type: "query", query: VIEWER_QUERY }),
      createGraphQLSnippet({
        name: "Team",
        type: "query",
        query: TEAM_QUERY,
        variables: { teamId: body.teamId },
      }),
    ];

    return NextResponse.json({ ok: true, viewer, team, graphql });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message ?? "Failed to test Linear connection" }, { status: 400 });
  }
}


