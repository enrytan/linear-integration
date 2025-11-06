"use client";

import { useEffect, useMemo, useState } from "react";
import Spinner from "@/components/Spinner";
import GraphQLPanel from "@/components/GraphQLPanel";
import type { GraphQLSnippet } from "@/types/graphql";

type Mapping = { localName: string; linearProjectId: string };
type Project = { id: string; name: string };

export default function ProjectMappingPage() {
  const [rows, setRows] = useState<Mapping[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [graphql, setGraphql] = useState<GraphQLSnippet[]>([]);

  const projectOptions = useMemo(() => {
    const sorted = [...projects].sort((a, b) => a.name.localeCompare(b.name));
    return sorted;
  }, [projects]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      setGraphql([]);
      try {
        const [cfgRes, projRes] = await Promise.all([
          fetch("/api/config", { cache: "no-store" }),
          fetch("/api/linear/projects", { cache: "no-store" }),
        ]);
        if (!cfgRes.ok) throw new Error("Failed to load config");
        const cfg = await cfgRes.json();
        setRows(Array.isArray(cfg.projectMappings) ? cfg.projectMappings : []);

        if (!projRes.ok) {
          const j = await projRes.json().catch(() => ({}));
          setGraphql(j?.graphql ?? []);
          throw new Error(j?.error || "Failed to load Linear projects");
        }
        const projs = await projRes.json();
        setProjects(projs.projects ?? []);
        setGraphql(projs.graphql ?? []);
      } catch (e: any) {
        setError(e?.message || "Failed to load data");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  function addRow() {
    setRows((prev) => [...prev, { localName: "", linearProjectId: "" }]);
  }

  function removeRow(index: number) {
    setRows((prev) => prev.filter((_, i) => i !== index));
  }

  function updateRow(index: number, patch: Partial<Mapping>) {
    setRows((prev) => prev.map((r, i) => (i === index ? { ...r, ...patch } : r)));
  }

  async function save() {
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      // Basic validation: drop empty rows
      const cleaned = rows.filter((r) => r.localName.trim().length > 0 && r.linearProjectId);
      const res = await fetch("/api/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectMappings: cleaned }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j?.error || "Failed to save mappings");
      }
      setMessage("Project mappings saved.");
    } catch (e: any) {
      setError(e?.message || "Failed to save");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen w-full flex items-start justify-center bg-white">
      <div className="w-full max-w-4xl px-6 py-12">
        <h1 className="text-2xl font-semibold mb-6 text-gray-900">Project Mapping</h1>
        <p className="text-sm text-gray-800 mb-6">
          Map your local project names to Linear projects for issue creation.
        </p>

        {loading ? (
          <Spinner label="Loading projects and mappings..." />
        ) : (
          <>
            {error && (
              <div className="mb-4 rounded-md bg-red-50 border border-red-200 text-red-700 px-3 py-2 text-sm">
                {error}
              </div>
            )}
            {message && (
              <div className="mb-4 rounded-md bg-green-50 border border-green-200 text-green-700 px-3 py-2 text-sm">
                {message}
              </div>
            )}

            <div className="overflow-x-auto rounded-md border border-gray-200">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Local Project Name</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Linear Project</th>
                    <th className="px-4 py-2"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                  {rows.length === 0 && (
                    <tr>
                      <td className="px-4 py-6 text-sm text-gray-700" colSpan={3}>
                        No mappings yet. Click "Add Mapping" to create one.
                      </td>
                    </tr>
                  )}
                  {rows.map((row, i) => (
                    <tr key={i}>
                      <td className="px-4 py-2">
                        <input
                          type="text"
                          value={row.localName}
                          onChange={(e) => updateRow(i, { localName: e.target.value })}
                          className={`w-full rounded-md border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black text-gray-900 placeholder-gray-500 ${row.localName.trim() ? "border-gray-300" : "border-yellow-300"}`}
                          placeholder="ProjMock1"
                        />
                      </td>
                      <td className="px-4 py-2">
                        <select
                          value={row.linearProjectId}
                          onChange={(e) => updateRow(i, { linearProjectId: e.target.value })}
                          className={`w-full rounded-md border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black bg-white text-gray-900 ${row.linearProjectId ? "border-gray-300" : "border-yellow-300"}`}
                        >
                          <option value="">Select a Linear project</option>
                          {projectOptions.map((p) => (
                            <option key={p.id} value={p.id}>{p.name}</option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-2 text-right">
                        <button
                          type="button"
                          onClick={() => removeRow(i)}
                          className="text-sm text-red-600 hover:text-red-700"
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4 flex items-center gap-3">
              <button
                type="button"
                onClick={addRow}
                className="inline-flex items-center justify-center rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-800 hover:bg-gray-50"
              >
                Add Mapping
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={save}
                className="inline-flex items-center justify-center rounded-md bg-black text-white px-4 py-2 text-sm font-medium hover:bg-gray-900 disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save Mappings"}
              </button>
            </div>
          </>
        )}

        <GraphQLPanel snippets={graphql} title="GraphQL Requests" />
      </div>
    </div>
  );
}


