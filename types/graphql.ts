export type GraphQLSnippetType = "query" | "mutation";

export interface GraphQLSnippet {
  name: string;
  type: GraphQLSnippetType;
  description?: string;
  query: string;
  variables?: Record<string, unknown> | null;
  curl?: string;
}


