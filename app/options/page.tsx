"use client";

import { useEffect, useMemo, useState } from "react";
import Spinner from "@/components/Spinner";
import GraphQLPanel from "@/components/GraphQLPanel";
import type { GraphQLSnippet } from "@/types/graphql";
import { TEAM_ISSUE_TYPES_QUERY, TEAM_STATES_QUERY } from "@/lib/linear/queries";

type OptionRow = { localValue: string; linearValueId: string };
type LinearOption = { id: string; name: string };
type PriorityOption = { id: string; name: string };

export default function OptionsMappingPage() {
  const [typeRows, setTypeRows] = useState<OptionRow[]>([]);
  const [statusRows, setStatusRows] = useState<OptionRow[]>([]);
  const [priorityRows, setPriorityRows] = useState<OptionRow[]>([]);

  const [types, setTypes] = useState<LinearOption[]>([]);
  const [states, setStates] = useState<LinearOption[]>([]);
  const [priorities, setPriorities] = useState<PriorityOption[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [graphql, setGraphql] = useState<GraphQLSnippet[]>([]);

  const sortedTypes = useMemo(() => [...types].sort((a, b) => a.name.localeCompare(b.name)), [types]);
  const sortedStates = useMemo(() => [...states].sort((a, b) => a.name.localeCompare(b.name)), [states]);
  const sortedPriorities = useMemo(() => [...priorities], [priorities]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      setGraphql([
        {
          name: "Team Issue Types",
          type: "query",
          query: TEAM_ISSUE_TYPES_QUERY,
          variables: { teamId: "<teamId>" },
        },
        {
          name: "Team Workflow States",
          type: "query",
          query: TEAM_STATES_QUERY,
          variables: { teamId: "<teamId>" },
        },
      ]);
      try {
        const [cfgRes, optsRes] = await Promise.all([
          fetch("/api/config", { cache: "no-store" }),
          fetch("/api/linear/options", { cache: "no-store" }),
        ]);
        if (!cfgRes.ok) throw new Error("Failed to load config");
        const cfg = await cfgRes.json();
        setGraphql((prev) =>
          prev.map((snippet) => ({
            ...snippet,
            variables: { teamId: cfg.teamId || "<teamId>" },
          }))
        );
        setTypeRows(Array.isArray(cfg.issueTypeMappings) ? cfg.issueTypeMappings : []);
        setStatusRows(Array.isArray(cfg.statusMappings) ? cfg.statusMappings : []);
        setPriorityRows(Array.isArray(cfg.priorityMappings) ? cfg.priorityMappings : []);

        if (!optsRes.ok) {
          const j = await optsRes.json().catch(() => ({}));
          setGraphql(j?.graphql ?? []);
          throw new Error(j?.error || "Failed to load Linear options");
        }
        const opts = await optsRes.json();
        setTypes((opts.types ?? []).map((t: any) => ({ id: t.id, name: t.name })));
        setStates((opts.states ?? []).map((s: any) => ({ id: s.id, name: s.name })));
        setPriorities((opts.priorities ?? []).map((p: any) => ({ id: p.id, name: p.name })));
        setGraphql(opts.graphql ?? []);
      } catch (e: any) {
        setError(e?.message || "Failed to load data");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  function addRow(setter: React.Dispatch<React.SetStateAction<OptionRow[]>>) {
    setter((prev) => [...prev, { localValue: "", linearValueId: "" }]);
  }
  function removeRow(setter: React.Dispatch<React.SetStateAction<OptionRow[]>>, index: number) {
    setter((prev) => prev.filter((_, i) => i !== index));
  }
  function updateRow(
    setter: React.Dispatch<React.SetStateAction<OptionRow[]>>,
    index: number,
    patch: Partial<OptionRow>
  ) {
    setter((prev) => prev.map((r, i) => (i === index ? { ...r, ...patch } : r)));
  }

  async function save() {
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      const cleanedTypes = typeRows.filter((r) => r.localValue.trim().length > 0 && r.linearValueId);
      const cleanedStates = statusRows.filter((r) => r.localValue.trim().length > 0 && r.linearValueId);
      const cleanedPriorities = priorityRows.filter((r) => r.localValue.trim().length > 0 && r.linearValueId);

      const res = await fetch("/api/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          issueTypeMappings: cleanedTypes,
          statusMappings: cleanedStates,
          priorityMappings: cleanedPriorities,
        }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j?.error || "Failed to save mappings");
      }
      setMessage("Option mappings saved.");
    } catch (e: any) {
      setError(e?.message || "Failed to save");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen w-full flex items-start justify-center bg-white">
      <div className="w-full max-w-5xl px-6 py-12">
        <h1 className="text-2xl font-semibold mb-6 text-gray-900">Options Mapping 123</h1>
        <p className="text-sm text-gray-800 mb-6">
          Map your local option values to Linear Issue Types, Workflow States (Statuses), and Priorities.
        </p>

        {loading ? (
          <Spinner label="Loading options and mappings..." />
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

            <Section
              title="Issue Type Mapping"
              rows={typeRows}
              options={sortedTypes}
              onAdd={() => addRow(setTypeRows)}
              onRemove={(i) => removeRow(setTypeRows, i)}
              onChange={(i, patch) => updateRow(setTypeRows, i, patch)}
              emptyHint="If your workspace doesn't support Issue Types, leave this empty."
            />

            <div className="h-8" />

            <Section
              title="Status Mapping"
              rows={statusRows}
              options={sortedStates}
              onAdd={() => addRow(setStatusRows)}
              onRemove={(i) => removeRow(setStatusRows, i)}
              onChange={(i, patch) => updateRow(setStatusRows, i, patch)}
            />

            <div className="h-8" />

            <Section
              title="Priority Mapping"
              rows={priorityRows}
              options={sortedPriorities}
              onAdd={() => addRow(setPriorityRows)}
              onRemove={(i) => removeRow(setPriorityRows, i)}
              onChange={(i, patch) => updateRow(setPriorityRows, i, patch)}
              valueLabel="Linear Priority"
            />

            <div className="mt-6">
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

function Section(props: {
  title: string;
  rows: OptionRow[];
  options: { id: string; name: string }[];
  onAdd: () => void;
  onRemove: (index: number) => void;
  onChange: (index: number, patch: Partial<OptionRow>) => void;
  valueLabel?: string;
  emptyHint?: string;
}) {
  const { title, rows, options, onAdd, onRemove, onChange, valueLabel, emptyHint } = props;
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-lg font-semibold">{title}</h2>
        <button
          type="button"
          onClick={onAdd}
          className="inline-flex items-center justify-center rounded-md border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-800 hover:bg-gray-50"
        >
          Add Row
        </button>
      </div>
      {emptyHint && (
        <p className="text-xs text-gray-700 mb-3">{emptyHint}</p>
      )}
      <div className="overflow-x-auto rounded-md border border-gray-200">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Local Value</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{valueLabel ?? "Linear Value"}</th>
              <th className="px-4 py-2"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {rows.map((row, i) => (
              <tr key={i}>
                <td className="px-4 py-2">
                  <input
                    type="text"
                    value={row.localValue}
                    onChange={(e) => onChange(i, { localValue: e.target.value })}
                    className="w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black text-gray-900 placeholder-gray-500"
                    placeholder="e.g. Bug / In Progress / Critical"
                  />
                </td>
                <td className="px-4 py-2">
                  <select
                    value={row.linearValueId}
                    onChange={(e) => onChange(i, { linearValueId: e.target.value })}
                    className="w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black bg-white text-gray-900"
                  >
                    <option value="">Select a value</option>
                    {options.map((opt) => (
                      <option key={opt.id} value={opt.id}>{opt.name}</option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-2 text-right">
                  <button
                    type="button"
                    onClick={() => onRemove(i)}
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
    </div>
  );
}


