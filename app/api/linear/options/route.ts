import { NextResponse } from "next/server";
import { getConfig } from "@/lib/storage/configRepository";
import {
  getIssueTypes,
  getWorkflowStates,
  getPriorityOptions,
  TEAM_ISSUE_TYPES_QUERY,
  TEAM_STATES_QUERY,
} from "@/lib/linear/queries";
import { createGraphQLSnippet } from "@/lib/linear/graphqlUtils";

export async function GET() {
  let teamId: string | null = null;
  try {
    const cfg = await getConfig();
    teamId = cfg.teamId || null;
    if (!cfg.apiKey || !cfg.teamId) {
      const graphql = [
        createGraphQLSnippet({
          name: "Team Issue Types",
          type: "query",
          query: TEAM_ISSUE_TYPES_QUERY,
          variables: { teamId: cfg.teamId },
        }),
        createGraphQLSnippet({
          name: "Team Workflow States",
          type: "query",
          query: TEAM_STATES_QUERY,
          variables: { teamId: cfg.teamId },
        }),
      ];
      return NextResponse.json({ error: "Missing apiKey or teamId in config", graphql }, { status: 400 });
    }
    const graphql = [
      createGraphQLSnippet({
        name: "Team Issue Types",
        type: "query",
        query: TEAM_ISSUE_TYPES_QUERY,
        variables: { teamId: cfg.teamId },
      }),
      createGraphQLSnippet({
        name: "Team Workflow States",
        type: "query",
        query: TEAM_STATES_QUERY,
        variables: { teamId: cfg.teamId },
      }),
    ];
    const [types, states] = await Promise.all([
      getIssueTypes(cfg.apiKey, cfg.teamId),
      getWorkflowStates(cfg.apiKey, cfg.teamId),
    ]);
    const priorities = getPriorityOptions();
    return NextResponse.json({ types, states, priorities, graphql });
  } catch (e: any) {
    const fallbackGraphql = [
      createGraphQLSnippet({
        name: "Team Issue Types",
        type: "query",
        query: TEAM_ISSUE_TYPES_QUERY,
        variables: { teamId: teamId ?? "<teamId>" },
      }),
      createGraphQLSnippet({
        name: "Team Workflow States",
        type: "query",
        query: TEAM_STATES_QUERY,
        variables: { teamId: teamId ?? "<teamId>" },
      }),
    ];
    return NextResponse.json(
      { error: e?.message ?? "Failed to fetch Linear options", graphql: fallbackGraphql },
      { status: 400 }
    );
  }
}


