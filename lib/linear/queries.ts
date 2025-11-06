import { linearGraphQL } from "./client";
import { LinearIssueType, LinearProject, LinearWorkflowState, LinearPriorityOption } from "@/types/linear";

// Basic viewer query for testing connectivity
export const VIEWER_QUERY = /* GraphQL */ `
  query Viewer {
    viewer { id name email }
  }
`;

export async function testViewer(apiKey: string): Promise<{ id: string; name: string; email: string }>
{
  const data = await linearGraphQL<{ viewer: { id: string; name: string; email: string } }>(apiKey, VIEWER_QUERY);
  return data.viewer;
}

// Fetch a team basic info (used to validate teamId)
export const TEAM_QUERY = /* GraphQL */ `
  query Team($teamId: String!) {
    team(id: $teamId) { id name key }
  }
`;

export async function getTeamInfo(apiKey: string, teamId: string): Promise<{ id: string; name: string; key: string }>
{
  const data = await linearGraphQL<{ team: { id: string; name: string; key: string } }>(apiKey, TEAM_QUERY, { teamId });
  return data.team;
}

// Fetch projects for a team
export const TEAM_PROJECTS_QUERY = /* GraphQL */ `
  query TeamProjects($teamId: String!) {
    team(id: $teamId) {
      id
      projects(first: 200) {
        nodes { id name }
      }
    }
  }
`;

export async function getProjectsForTeam(apiKey: string, teamId: string): Promise<LinearProject[]>
{
  const data = await linearGraphQL<{ team: { projects: { nodes: { id: string; name: string }[] } } }>(
    apiKey,
    TEAM_PROJECTS_QUERY,
    { teamId }
  );
  return data.team?.projects?.nodes ?? [];
}

// Fetch workflow states (statuses) for a team
export const TEAM_STATES_QUERY = /* GraphQL */ `
  query TeamStates($teamId: ID!) {
    workflowStates(first: 200, filter: { team: { id: { eq: $teamId } } }) {
      nodes { id name type }
    }
  }
`;

export async function getWorkflowStates(apiKey: string, teamId: string): Promise<LinearWorkflowState[]>
{
  const data = await linearGraphQL<{ workflowStates: { nodes: LinearWorkflowState[] } }>(
    apiKey,
    TEAM_STATES_QUERY,
    { teamId }
  );
  return data.workflowStates?.nodes ?? [];
}

// Fetch issue types for a team (if available). If unsupported in the workspace, this may return []
export const TEAM_ISSUE_TYPES_QUERY = /* GraphQL */ `
  query AllIssueLabels {
    issueLabels(first: 200) {
      nodes { id name }
    }
  }
`;

export async function getIssueTypes(apiKey: string, teamId: string): Promise<LinearIssueType[]>
{
  try {
    const data = await linearGraphQL<{ issueLabels: { nodes: LinearIssueType[] } }>(
      apiKey,
      TEAM_ISSUE_TYPES_QUERY,
      { teamId }
    );
    return data.issueLabels?.nodes ?? [];
  } catch (e) {
    // Some workspaces may not have issue types enabled; return empty for graceful UI handling
    return [];
  }
}

// Priority options: Linear supports numeric priorities 0..4.
// We expose a default set of labels which commonly map to Linear defaults.
export function getPriorityOptions(): LinearPriorityOption[] {
  return [
    { id: "0", value: 0, name: "No priority" },
    { id: "1", value: 1, name: "Low" },
    { id: "2", value: 2, name: "Medium" },
    { id: "3", value: 3, name: "High" },
    { id: "4", value: 4, name: "Urgent" },
  ];
}

// Create issue
export const ISSUE_CREATE_MUTATION = /* GraphQL */ `
  mutation CreateIssue($input: IssueCreateInput!) {
    issueCreate(input: $input) {
      success
      issue { id identifier title }
    }
  }
`;

export interface CreateIssueInput {
  teamId: string;
  title: string;
  description?: string | null;
  projectId?: string | null;
  stateId?: string | null;
  priority?: number | null;
  labelIds?: string[] | null;
}

export async function createIssue(apiKey: string, input: CreateIssueInput): Promise<{ id: string; identifier: string; title: string }>
{
  const sanitizedInput: CreateIssueInput = {
    ...input,
    labelIds: input.labelIds && input.labelIds.length > 0 ? input.labelIds : null,
  };

  const data = await linearGraphQL<{
    issueCreate: { success: boolean; issue: { id: string; identifier: string; title: string } | null };
  }>(apiKey, ISSUE_CREATE_MUTATION, { input: sanitizedInput });

  if (!data.issueCreate?.success || !data.issueCreate.issue) {
    throw new Error("Failed to create issue in Linear");
  }
  return data.issueCreate.issue;
}


