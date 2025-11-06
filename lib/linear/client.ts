export const LINEAR_GRAPHQL_ENDPOINT = "https://api.linear.app/graphql";

type GraphQLRequest = {
  query: string;
  variables?: Record<string, unknown>;
};

type GraphQLError = {
  message: string;
  path?: (string | number)[];
  extensions?: Record<string, unknown>;
};

type GraphQLResponse<T> = {
  data?: T;
  errors?: GraphQLError[];
};

export async function linearGraphQL<T>(apiKey: string, query: string, variables?: Record<string, unknown>): Promise<T> {
  if (!apiKey) {
    throw new Error("Linear API key is missing");
  }

  const body: GraphQLRequest = { query, variables };

  const res = await fetch(LINEAR_GRAPHQL_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": apiKey,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Linear request failed (${res.status}): ${text}`);
  }

  const json = (await res.json()) as GraphQLResponse<T>;
  if (json.errors?.length) {
    const message = json.errors.map(e => e.message).join(" | ");
    throw new Error(`Linear GraphQL error: ${message}`);
  }
  if (!json.data) {
    throw new Error("Linear GraphQL: missing data in response");
  }
  return json.data;
}


