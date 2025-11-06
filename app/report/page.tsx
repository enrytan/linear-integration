"use client";

import { useEffect, useMemo, useState } from "react";
import Spinner from "@/components/Spinner";
import GraphQLPanel from "@/components/GraphQLPanel";
import type { GraphQLSnippet } from "@/types/graphql";

type Config = {
  projectMappings: { localName: string }[];
  issueTypeMappings: { localValue: string }[];
  statusMappings: { localValue: string }[];
  priorityMappings: { localValue: string }[];
};

type CreateIssueResponse = {
  ok: boolean;
  issue?: { id: string; identifier: string; title: string };
  issueUrl?: string;
  error?: string;
  graphql?: GraphQLSnippet[];
};

export default function ReportPage() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const [localProjectName, setLocalProjectName] = useState("");
  const [localIssueTypeValue, setLocalIssueTypeValue] = useState("");
  const [localStatusValue, setLocalStatusValue] = useState("");
  const [localPriorityValue, setLocalPriorityValue] = useState("");

  const [cfg, setCfg] = useState<Config | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [graphql, setGraphql] = useState<GraphQLSnippet[]>([]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/config", { cache: "no-store" });
        if (!res.ok) throw new Error("Failed to load config");
        const c = (await res.json()) as Config;
        setCfg(c);
      } catch (e: any) {
        setError(e?.message || "Failed to load configuration");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const projectOptions = useMemo(
    () => (cfg?.projectMappings ?? []).map((m) => m.localName).filter(Boolean),
    [cfg]
  );
  const typeOptions = useMemo(
    () => (cfg?.issueTypeMappings ?? []).map((m) => m.localValue).filter(Boolean),
    [cfg]
  );
  const statusOptions = useMemo(
    () => (cfg?.statusMappings ?? []).map((m) => m.localValue).filter(Boolean),
    [cfg]
  );
  const priorityOptions = useMemo(
    () => (cfg?.priorityMappings ?? []).map((m) => m.localValue).filter(Boolean),
    [cfg]
  );

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setGraphql([]);

    if (!title.trim()) {
      setError("Title is required.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/linear/issues", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          localProjectName: localProjectName || null,
          localIssueTypeValue: localIssueTypeValue || null,
          localStatusValue: localStatusValue || null,
          localPriorityValue: localPriorityValue || null,
        }),
      });
      const json = (await res.json()) as CreateIssueResponse;
      setGraphql(json.graphql ?? []);
      if (!res.ok || !json.ok || !json.issue) {
        throw new Error(json.error || "Failed to create issue");
      }
      const link = json.issueUrl ? ` - ${json.issueUrl}` : "";
      setMessage(`Created issue ${json.issue.identifier}${link ? ` (${link})` : ""}`);
      setTitle("");
      setDescription("");
      setLocalProjectName("");
      setLocalIssueTypeValue("");
      setLocalStatusValue("");
      setLocalPriorityValue("");
    } catch (err: any) {
      setError(err?.message || "Failed to create issue");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen w-full flex items-start justify-center bg-white">
      <div className="w-full max-w-2xl px-6 py-12">
        <h1 className="text-2xl font-semibold mb-6 text-gray-900">Bug Report</h1>
        <p className="text-sm text-gray-800 mb-8">
          Submit a bug that will be created in Linear using your configured mappings.
        </p>

        {loading ? (
          <Spinner label="Loading configuration..." />
        ) : (
          <form onSubmit={onSubmit} className="space-y-6">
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

            <div>
              <label className="block text-sm font-medium mb-2 text-gray-900" htmlFor="title">Title</label>
              <input
                id="title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black text-gray-900 placeholder-gray-500"
                placeholder="Bug title"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-gray-900" htmlFor="description">Description</label>
              <textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-md border border-gray-300 px-3 py-2 h-32 focus:outline-none focus:ring-2 focus:ring-black text-gray-900 placeholder-gray-500"
                placeholder="Steps to reproduce, expected/actual behavior..."
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-900" htmlFor="project">Mock Project</label>
                <select
                  id="project"
                  value={localProjectName}
                  onChange={(e) => setLocalProjectName(e.target.value)}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black bg-white text-gray-900"
                >
                  <option value="">—</option>
                  {projectOptions.map((name) => (
                    <option key={name} value={name}>{name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-gray-900" htmlFor="type">Issue Type</label>
                <select
                  id="type"
                  value={localIssueTypeValue}
                  onChange={(e) => setLocalIssueTypeValue(e.target.value)}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black bg-white text-gray-900"
                >
                  <option value="">—</option>
                  {typeOptions.map((v) => (
                    <option key={v} value={v}>{v}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-gray-900" htmlFor="status">Status</label>
                <select
                  id="status"
                  value={localStatusValue}
                  onChange={(e) => setLocalStatusValue(e.target.value)}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black bg-white text-gray-900"
                >
                  <option value="">—</option>
                  {statusOptions.map((v) => (
                    <option key={v} value={v}>{v}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-gray-900" htmlFor="priority">Priority</label>
                <select
                  id="priority"
                  value={localPriorityValue}
                  onChange={(e) => setLocalPriorityValue(e.target.value)}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black bg-white text-gray-900"
                >
                  <option value="">—</option>
                  {priorityOptions.map((v) => (
                    <option key={v} value={v}>{v}</option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center rounded-md bg-black text-white px-4 py-2 text-sm font-medium hover:bg-gray-900 disabled:opacity-50"
            >
              {submitting ? "Submitting..." : "Create Issue in Linear"}
            </button>
          </form>
        )}

        <GraphQLPanel snippets={graphql} title="GraphQL Requests" />
      </div>
    </div>
  );
}


