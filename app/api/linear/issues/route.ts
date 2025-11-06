import { NextResponse } from "next/server";
import { getConfig } from "@/lib/storage/configRepository";
import { createIssue, ISSUE_CREATE_MUTATION } from "@/lib/linear/queries";
import { resolveIssueTypeId, resolvePriorityNumber, resolveProjectId, resolveStatusId } from "@/lib/linear/mappers";
import { createGraphQLSnippet } from "@/lib/linear/graphqlUtils";

type CreateIssueBody = {
  title?: string;
  description?: string;
  localProjectName?: string | null;
  localIssueTypeValue?: string | null;
  localStatusValue?: string | null;
  localPriorityValue?: string | null;
};

export async function POST(request: Request) {
  try {
    const cfg = await getConfig();
    if (!cfg.apiKey || !cfg.teamId) {
      return NextResponse.json({ error: "Missing apiKey or teamId in config" }, { status: 400 });
    }

    const body = (await request.json()) as CreateIssueBody;
    if (!body?.title) {
      return NextResponse.json({ error: "title is required" }, { status: 400 });
    }

    const projectId = resolveProjectId(cfg, body.localProjectName ?? null);
    const issueLabelId = resolveIssueTypeId(cfg, body.localIssueTypeValue ?? null);
    const stateId = resolveStatusId(cfg, body.localStatusValue ?? null);
    const priority = resolvePriorityNumber(cfg, body.localPriorityValue ?? null);

    // Validate mappings if any of the local values were provided
    if (body.localProjectName && !projectId) {
      return NextResponse.json({ error: `No mapping found for project: ${body.localProjectName}` }, { status: 400 });
    }
    if (body.localIssueTypeValue && !issueLabelId) {
      return NextResponse.json({ error: `No mapping found for issue type/label: ${body.localIssueTypeValue}` }, { status: 400 });
    }
    if (body.localStatusValue && !stateId) {
      return NextResponse.json({ error: `No mapping found for status: ${body.localStatusValue}` }, { status: 400 });
    }
    if (body.localPriorityValue && priority == null) {
      return NextResponse.json({ error: `No mapping found for priority: ${body.localPriorityValue}` }, { status: 400 });
    }

    const input = {
      teamId: cfg.teamId,
      title: body.title,
      description: body.description ?? null,
      projectId: projectId ?? null,
      stateId: stateId ?? null,
      priority: priority ?? null,
      labelIds: issueLabelId ? [issueLabelId] : null,
    };

    const issue = await createIssue(cfg.apiKey, input);

    const issueUrl = `https://linear.app/issue/${issue.identifier}`;
    const graphql = [
      createGraphQLSnippet({
        name: "Create Issue",
        type: "mutation",
        query: ISSUE_CREATE_MUTATION,
        variables: { input },
      }),
    ];
    return NextResponse.json({ ok: true, issue, issueUrl, graphql });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message ?? "Failed to create Linear issue" }, { status: 400 });
  }
}


