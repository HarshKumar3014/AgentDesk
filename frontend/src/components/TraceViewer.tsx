import React, { useState } from "react";
import clsx from "clsx";
import { ChevronDown, ChevronRight, Cpu, Search, Wrench, ShieldCheck } from "lucide-react";
import type { TraceEntry } from "../api/client";
import { GroundingBar } from "./GroundingBar";

const AGENT_META: Record<string, { label: string; icon: React.ReactNode; color: string }> = {
  intake: {
    label: "Intake & Classification",
    icon: <Cpu size={16} />,
    color: "text-violet-700 bg-violet-50 border-violet-200",
  },
  retrieval: {
    label: "Knowledge Retrieval",
    icon: <Search size={16} />,
    color: "text-blue-700 bg-blue-50 border-blue-200",
  },
  resolution: {
    label: "Resolution & Action",
    icon: <Wrench size={16} />,
    color: "text-amber-700 bg-amber-50 border-amber-200",
  },
  governance: {
    label: "Governance & Escalation",
    icon: <ShieldCheck size={16} />,
    color: "text-emerald-700 bg-emerald-50 border-emerald-200",
  },
};

function AgentCard({ entry, index }: { entry: TraceEntry; index: number }) {
  const [open, setOpen] = useState(index === 0);
  const meta = AGENT_META[entry.agent] ?? {
    label: entry.agent,
    icon: <Cpu size={16} />,
    color: "text-snow-700 bg-snow-50 border-snow-200",
  };

  const gsOutput = entry.output?.grounding_score as number | undefined;

  return (
    <div className={clsx("card border rounded-lg overflow-hidden", meta.color.split(" ").slice(1).join(" "))}>
      <button
        className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/50 transition-colors cursor-pointer text-left"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
      >
        <span className={clsx("flex items-center gap-1.5 text-sm font-semibold", meta.color.split(" ")[0])}>
          {meta.icon}
          <span>
            {index + 1}. {meta.label}
          </span>
        </span>
        <span className="ml-auto">
          {open ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
        </span>
      </button>

      {open && (
        <div className="border-t border-current/10 divide-y divide-current/10">
          <Section title="Input">
            <Pre value={entry.input} />
          </Section>
          <Section title="Reasoning">
            <p className="text-sm text-snow-700 leading-relaxed">{entry.reasoning || "—"}</p>
          </Section>
          <Section title="Output">
            <Pre value={entry.output} />
            {gsOutput !== undefined && (
              <div className="mt-3">
                <p className="field-label mb-1">Grounding score</p>
                <GroundingBar score={gsOutput} />
              </div>
            )}
          </Section>
        </div>
      )}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="px-4 py-3 bg-white/60">
      <p className="field-label mb-2">{title}</p>
      {children}
    </div>
  );
}

function Pre({ value }: { value: unknown }) {
  return (
    <pre className="text-xs font-mono bg-snow-50 border border-snow-200 rounded p-3 overflow-x-auto text-snow-800 whitespace-pre-wrap break-words">
      {JSON.stringify(value, null, 2)}
    </pre>
  );
}

export function TraceViewer({
  trace,
  decision,
  groundingScore,
}: {
  trace: TraceEntry[];
  decision: string | null;
  groundingScore: number | null;
}) {
  if (!trace || trace.length === 0) {
    return (
      <div className="text-sm text-snow-500 italic py-8 text-center">
        No trace yet — run pipeline to generate.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {trace.map((entry, i) => (
        <AgentCard key={i} entry={entry} index={i} />
      ))}

      {decision && (
        <div className="card px-4 py-4 bg-snow-900 text-white border-0 rounded-lg">
          <p className="field-label text-snow-400 mb-2">Final Decision</p>
          <div className="flex items-center gap-4">
            <span
              className={clsx(
                "text-base font-semibold",
                decision === "auto_resolve" ? "text-green-400" : "text-orange-400"
              )}
            >
              {decision === "auto_resolve" ? "Auto-Resolved" : "Escalated to Human"}
            </span>
            {groundingScore !== null && (
              <span className="text-snow-400 text-sm font-mono">
                grounding: {groundingScore.toFixed(3)}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
