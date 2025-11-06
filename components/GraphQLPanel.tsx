"use client";

import { useState } from "react";
import type { GraphQLSnippet } from "@/types/graphql";

interface Props {
  snippets: GraphQLSnippet[];
  title?: string;
}

export default function GraphQLPanel({ snippets, title = "GraphQL" }: Props) {
  const [open, setOpen] = useState(true);

  return (
    <div className="mt-6 border border-gray-200 rounded-lg bg-gray-50 text-gray-900">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-4 py-2 text-left text-sm font-medium"
      >
        <span>{title}</span>
        <span>{open ? "Hide" : "Show"}</span>
      </button>
      {open && (
        <div className="px-4 pb-4 space-y-4">
          {snippets.length === 0 && (
            <div className="text-xs text-gray-900">
              No GraphQL requests captured yet. Trigger an action to see the queries here.
            </div>
          )}
          {snippets.map((snippet, index) => (
            <div key={index} className="space-y-2">
              <div className="text-xs font-semibold uppercase tracking-wide">
                {snippet.type.toUpperCase()} • {snippet.name}
              </div>
              {snippet.description && (
                <p className="text-xs">{snippet.description}</p>
              )}
              <div>
                <div className="text-xs font-semibold mb-1">Query</div>
                <pre className="overflow-auto text-xs bg-white border border-gray-200 rounded-md p-3 whitespace-pre-wrap text-gray-900">
{snippet.query}
                </pre>
              </div>
              {snippet.variables && Object.keys(snippet.variables).length > 0 && (
                <div>
                  <div className="text-xs font-semibold mb-1">Variables</div>
                  <pre className="overflow-auto text-xs bg-white border border-gray-200 rounded-md p-3 whitespace-pre-wrap text-gray-900">
{JSON.stringify(snippet.variables, null, 2)}
                  </pre>
                </div>
              )}
              {snippet.curl && (
                <div>
                  <div className="text-xs font-semibold mb-1">curl</div>
                  <pre className="overflow-auto text-xs bg-white border border-gray-200 rounded-md p-3 whitespace-pre-wrap text-gray-900">
{snippet.curl}
                  </pre>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}


