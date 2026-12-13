import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Terminal, ArrowRight, Cpu, Search, Wrench, ShieldCheck, Loader2,
  CircleCheck, AlertTriangle, FileText, Sparkles,
} from "lucide-react";
import { api, type TriageResult } from "../api/client";

const SAMPLES = [
  "VPN keeps disconnecting every few minutes on the corporate network",
  "Cannot log in to email, password reset link not arriving",
  "Laptop won't boot after the latest Windows update",
  "Shared drive is inaccessible, getting permission denied error",
];

const URGENCY_LABEL: Record<number, string> = { 1: "Critical", 2: "High", 3: "Medium" };

const STAGES = [
  { key: "intake", label: "Classifying", icon: Cpu },
  { key: "retrieval", label: "Retrieving precedent", icon: Search },
  { key: "resolution", label: "Drafting resolution", icon: Wrench },
  { key: "governance", label: "Governance check", icon: ShieldCheck },
];

export function Triage() {
  const [short, setShort] = useState("");
  const [desc, setDesc] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TriageResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const run = async () => {
    if (!short.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const r = await api.triage(short, desc);
      setResult(r);
    } catch (e) {
      setError("Pipeline failed — is the backend running and an LLM reachable?");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-ink-950 text-ink-300 font-sans">
      {/* Nav */}
      <nav className="fixed top-4 inset-x-4 z-50 max-w-5xl mx-auto">
        <div className="glass-dark px-5 h-14 flex items-center gap-3">
          <Link to="/" className="flex items-center gap-2">
            <Terminal size={18} className="text-run" />
            <span className="font-mono font-semibold text-ink-200 text-sm">agentic<span className="text-run">·</span>itsm</span>
          </Link>
          <div className="ml-auto flex items-center gap-1">
            <Link to="/console" className="btn-outline border-0 px-3 py-1.5 text-ink-400 hover:text-ink-200">
              Console
            </Link>
            <Link to="/" className="btn-outline px-4 py-1.5">Home</Link>
          </div>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-6 pt-32 pb-24">
        <div className="max-w-2xl">
          <p className="chip mb-4"><Sparkles size={13} className="text-run" /> live agent run</p>
          <h1 className="font-display text-4xl font-bold text-ink-200 tracking-tight">
            Describe an incident. Watch the agents work.
          </h1>
          <p className="mt-3 text-ink-400 leading-relaxed">
            Type a symptom like you would in a ServiceNow form. The pipeline classifies
            it, finds precedent in 25k past resolutions, drafts a fix, and tells you
            whether the answer is grounded enough to trust.
          </p>
        </div>

        {/* Input */}
        <div className="glass-dark p-6 mt-8">
          <label htmlFor="short" className="field-label text-ink-500">Short description</label>
          <input
            id="short"
            value={short}
            onChange={(e) => setShort(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && run()}
            placeholder="e.g. VPN keeps disconnecting on the corporate network"
            className="w-full mt-2 bg-ink-900 border border-ink-700 rounded-lg px-4 py-3 text-ink-200
                       placeholder:text-ink-600 focus:outline-none focus:ring-2 focus:ring-run/40 focus:border-run/50"
          />

          <label htmlFor="desc" className="field-label text-ink-500 mt-4 block">
            Description <span className="normal-case font-normal text-ink-600">(optional)</span>
          </label>
          <textarea
            id="desc"
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            rows={3}
            placeholder="Add any extra detail…"
            className="w-full mt-2 bg-ink-900 border border-ink-700 rounded-lg px-4 py-3 text-ink-200
                       placeholder:text-ink-600 focus:outline-none focus:ring-2 focus:ring-run/40 focus:border-run/50 resize-none"
          />

          <div className="flex flex-wrap items-center gap-2 mt-4">
            {SAMPLES.map((s) => (
              <button
                key={s}
                onClick={() => setShort(s)}
                className="chip hover:border-run/40 hover:text-ink-200 transition-colors max-w-full truncate"
                title={s}
              >
                {s.length > 38 ? s.slice(0, 38) + "…" : s}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 mt-5">
            <button
              onClick={run}
              disabled={loading || !short.trim()}
              className="btn-run px-6 py-3 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {loading ? <Loader2 size={16} className="animate-spin" /> : <ArrowRight size={16} />}
              {loading ? "Agents running…" : "Run pipeline"}
            </button>
            <span className="text-xs text-ink-600">Typically 20–60s on a local model.</span>
          </div>
        </div>

        {loading && <RunningStages />}
        {error && (
          <div className="glass-dark p-5 mt-6 border-high/40 flex items-center gap-3 text-sm text-ink-300">
            <AlertTriangle size={18} className="text-high" /> {error}
          </div>
        )}
        {result && <Result r={result} />}
      </div>
    </div>
  );
}

function RunningStages() {
  return (
    <div className="glass-dark p-6 mt-6">
      <div className="grid sm:grid-cols-4 gap-3">
        {STAGES.map(({ key, label, icon: Icon }, i) => (
          <div key={key} className="flex items-center gap-2 text-sm">
            <span
              className="w-8 h-8 rounded-lg bg-ink-900 border border-ink-700 flex items-center justify-center text-run"
              style={{ animation: `pulse-dot 1.4s ease-in-out ${i * 0.2}s infinite` }}
            >
              <Icon size={15} />
            </span>
            <span className="text-ink-400">{label}…</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Result({ r }: { r: TriageResult }) {
  const grounded = r.grounded;
  const pct = Math.round(r.grounding_score * 100);

  return (
    <div className="mt-6 space-y-6 animate-fade-up">
      {/* Verdict banner */}
      <div className={`glass-dark p-6 ${grounded ? "border-run/40" : "border-high/40"}`}>
        <div className="flex flex-wrap items-center gap-4">
          <span
            className={`w-12 h-12 rounded-xl flex items-center justify-center ${
              grounded ? "bg-run/10 text-run" : "bg-high/10 text-high"
            }`}
          >
            {grounded ? <CircleCheck size={24} /> : <AlertTriangle size={24} />}
          </span>
          <div>
            <p className="font-display text-xl font-semibold text-ink-200">
              {r.decision === "auto_resolve" ? "Auto-resolved" : "Escalated to a human"}
            </p>
            <p className="text-sm text-ink-400">
              {grounded
                ? "Draft is supported by retrieved evidence above threshold."
                : "Evidence too weak to trust — left open with a work note."}
            </p>
          </div>
          <div className="ml-auto text-right">
            <p className="font-mono text-3xl font-bold text-ink-200 tabular-nums">
              {r.grounding_score.toFixed(3)}
            </p>
            <p className="font-mono text-xs text-ink-500">grounding / thr {r.grounding_threshold.toFixed(2)}</p>
          </div>
        </div>
        <div className="h-2 rounded-full bg-ink-900 overflow-hidden mt-5">
          <div
            className={`h-full rounded-full ${grounded ? "bg-run" : "bg-high"}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Predictions */}
      <div className="grid sm:grid-cols-3 gap-4">
        <Stat label="Category" value={r.category_pred || "—"} mono />
        <Stat
          label="Urgency"
          value={r.urgency_pred ? `${r.urgency_pred} · ${URGENCY_LABEL[r.urgency_pred] || ""}` : "—"}
        />
        <Stat label="Assignment group" value={r.assignment_group_pred || "—"} />
      </div>

      {/* Recommended solution */}
      <div className="glass-dark p-6">
        <div className="flex items-center gap-2 mb-3">
          <Wrench size={16} className="text-run" />
          <h3 className="font-display font-semibold text-ink-200">Recommended resolution</h3>
        </div>
        <p className="text-[15px] text-ink-300 leading-relaxed whitespace-pre-wrap">
          {r.draft_resolution || "—"}
        </p>
      </div>

      {/* Evidence */}
      <div className="glass-dark p-6">
        <div className="flex items-center gap-2 mb-4">
          <FileText size={16} className="text-run" />
          <h3 className="font-display font-semibold text-ink-200">
            Evidence — {r.retrieved_docs.length} retrieved precedents
          </h3>
        </div>
        <div className="space-y-3">
          {r.retrieved_docs.map((d, i) => (
            <div key={i} className="bg-ink-900/60 border border-ink-800 rounded-lg p-4">
              <div className="flex items-center gap-3 mb-2">
                <span className="font-mono text-xs text-run">{d.number || `#${i + 1}`}</span>
                <span className="chip py-0.5">{d.category || "—"}</span>
                <span className="ml-auto font-mono text-xs text-ink-500">
                  similarity {d.score.toFixed(3)}
                </span>
              </div>
              <p className="text-sm text-ink-400 leading-relaxed line-clamp-3">
                {d.resolution_notes || d.resolution || d.text || "—"}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Link to={`/console/${r.sys_id}`} className="btn-outline px-5 py-2.5">
          View full trace in console <ArrowRight size={15} />
        </Link>
      </div>
    </div>
  );
}

function Stat({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="glass-dark p-5">
      <p className="field-label text-ink-500">{label}</p>
      <p className={`mt-1 text-ink-200 text-lg font-semibold capitalize ${mono ? "font-mono" : "font-display"}`}>
        {value}
      </p>
    </div>
  );
}
