import { NextResponse } from "next/server";
import { getConfig } from "@/lib/storage/configRepository";
import { getProjectsForTeam, TEAM_PROJECTS_QUERY } from "@/lib/linear/queries";
import { createGraphQLSnippet } from "@/lib/linear/graphqlUtils";

export async function GET() {
  try {
    const cfg = await getConfig();
    if (!cfg.apiKey || !cfg.teamId) {
      return NextResponse.json({ error: "Missing apiKey or teamId in config" }, { status: 400 });
    }
    const projects = await getProjectsForTeam(cfg.apiKey, cfg.teamId);
    const graphql = [
      createGraphQLSnippet({
        name: "Team Projects",
        type: "query",
        query: TEAM_PROJECTS_QUERY,
        variables: { teamId: cfg.teamId },
      }),
    ];
    return NextResponse.json({ projects, graphql });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? "Failed to fetch Linear projects" }, { status: 400 });
  }
}


