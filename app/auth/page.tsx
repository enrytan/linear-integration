"use client";

import { useEffect, useState } from "react";
import GraphQLPanel from "@/components/GraphQLPanel";
import type { GraphQLSnippet } from "@/types/graphql";

type TestResult = {
  ok: boolean;
  viewer?: { id: string; name: string; email: string };
  team?: { id: string; name: string; key: string };
  error?: string;
  graphql?: GraphQLSnippet[];
};

export default function AuthPage() {
  const [apiKey, setApiKey] = useState("");
  const [teamId, setTeamId] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [graphql, setGraphql] = useState<GraphQLSnippet[]>([]);
  const disabled = !apiKey || !teamId || loading;

  useEffect(() => {
    // Prefill from server config
    const load = async () => {
      try {
        const res = await fetch("/api/config", { cache: "no-store" });
        if (!res.ok) return;
        const cfg = await res.json();
        setApiKey(cfg.apiKey ?? "");
        setTeamId(cfg.teamId ?? "");
      } catch {
        // ignore prefill errors in POC
      }
    };
    load();
  }, []);

  async function onSaveAndTest(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setGraphql([]);

    if (!apiKey || !teamId) {
      setError("API key and Team ID are required.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/linear/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiKey, teamId }),
      });
      const json = (await res.json()) as TestResult;
      setGraphql(json.graphql ?? []);
      if (!res.ok || !json.ok) {
        throw new Error(json.error || "Failed to connect to Linear");
      }
      setMessage(
        `Connected as ${json.viewer?.name ?? "(unknown)"} to team ${json.team?.name ?? "(unknown)"}`
      );
    } catch (err: any) {
      setError(err?.message || "Failed to connect");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen w-full flex items-start justify-center bg-white">
      <div className="w-full max-w-xl px-6 py-12">
        <h1 className="text-2xl font-semibold mb-6 text-gray-900">Authentication</h1>
        <p className="text-sm text-gray-800 mb-8">
          Enter your Linear Personal API key and default Team ID. We will save these to a local JSON file on the server and test the connection.
        </p>

        <form onSubmit={onSaveAndTest} className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2 text-gray-900" htmlFor="apiKey">Linear API Key</label>
            <input
              id="apiKey"
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className={`w-full rounded-md border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black text-gray-900 placeholder-gray-500 ${!apiKey && error ? "border-red-300" : "border-gray-300"}`}
              placeholder="lin_api_..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 text-gray-900" htmlFor="teamId">Default Team ID</label>
            <input
              id="teamId"
              type="text"
              value={teamId}
              onChange={(e) => setTeamId(e.target.value)}
              className={`w-full rounded-md border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black text-gray-900 placeholder-gray-500 ${!teamId && error ? "border-red-300" : "border-gray-300"}`}
              placeholder="team_..."
            />
          </div>

          {error && (
            <div className="rounded-md bg-red-50 border border-red-200 text-red-700 px-3 py-2 text-sm">
              {error}
            </div>
          )}
          {message && (
            <div className="rounded-md bg-green-50 border border-green-200 text-green-700 px-3 py-2 text-sm">
              {message}
            </div>
          )}

          <button
            type="submit"
            disabled={disabled}
            className="inline-flex items-center justify-center rounded-md bg-black text-white px-4 py-2 text-sm font-medium hover:bg-gray-900 disabled:opacity-50"
          >
            {loading ? "Saving & Testing..." : "Save & Test Connection"}
          </button>
        </form>

        <GraphQLPanel snippets={graphql} title="GraphQL Test Calls" />
      </div>
    </div>
  );
}


