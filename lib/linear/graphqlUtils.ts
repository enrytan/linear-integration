import { GraphQLSnippet, GraphQLSnippetType } from "@/types/graphql";
import { LINEAR_GRAPHQL_ENDPOINT } from "./client";

function buildCurl(query: string, variables?: Record<string, unknown> | null): string {
  const payload = JSON.stringify({ query, variables: variables ?? undefined });
  return [
    "curl -X POST",
    LINEAR_GRAPHQL_ENDPOINT,
    "-H \"Content-Type: application/json\"",
    "-H \"Authorization: <API_KEY>\"",
    `-d '${payload}'`,
  ].join(" \
  ");
}

export function createGraphQLSnippet(params: {
  name: string;
  type: GraphQLSnippetType;
  description?: string;
  query: string;
  variables?: Record<string, unknown> | null;
  includeCurl?: boolean;
}): GraphQLSnippet {
  const { name, type, description, query, variables, includeCurl = true } = params;
  return {
    name,
    type,
    description,
    query,
    variables: variables ?? null,
    curl: includeCurl ? buildCurl(query, variables ?? null) : undefined,
  };
}


