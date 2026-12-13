import React, { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Play, RefreshCw, AlertTriangle } from "lucide-react";
import { api, type Incident, type TraceEntry } from "../api/client";
import { UrgencyBadge } from "../components/UrgencyBadge";
import { StateBadge } from "../components/StateBadge";
import { DecisionBadge } from "../components/DecisionBadge";
import { GroundingBar } from "../components/GroundingBar";
import { TraceViewer } from "../components/TraceViewer";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="field-label">{label}</p>
      <div className="field-value">{children}</div>
    </div>
  );
}

export function IncidentDetail() {
  const { sys_id } = useParams<{ sys_id: string }>();
  const nav = useNavigate();
  const [incident, setIncident] = useState<Incident | null>(null);
  const [trace, setTrace] = useState<TraceEntry[]>([]);
  const [decision, setDecision] = useState<string | null>(null);
  const [groundingScore, setGroundingScore] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [polling, setPolling] = useState(false);

  const loadIncident = useCallback(async () => {
    if (!sys_id) return;
    const data = await api.getIncident(sys_id);
    setIncident(data.result);
    setTrace(data.result.trace || []);
    setDecision(data.result.decision || null);
    setGroundingScore(data.result.grounding_score);
  }, [sys_id]);

  useEffect(() => {
    setLoading(true);
    loadIncident().finally(() => setLoading(false));
  }, [loadIncident]);

  // Poll for trace updates after pipeline starts
  useEffect(() => {
    if (!polling || !sys_id) return;
    const id = setInterval(async () => {
      const t = await api.getTrace(sys_id);
      setTrace(t.trace);
      setDecision(t.decision);
      setGroundingScore(t.grounding_score);
      if (t.decision) {
        setPolling(false);
        await loadIncident();
      }
    }, 3000);
    return () => clearInterval(id);
  }, [polling, sys_id, loadIncident]);

  const handleRun = async () => {
    if (!sys_id) return;
    setRunning(true);
    setTrace([]);
    setDecision(null);
    try {
      await api.runPipeline(sys_id);
      setPolling(true);
    } finally {
      setRunning(false);
    }
  };

  if (loading) {
    return <div className="text-snow-400 py-16 text-center">Loading…</div>;
  }
  if (!incident) {
    return <div className="text-red-500 py-16 text-center">Incident not found.</div>;
  }

  return (
    <div className="space-y-6">
      {/* Back + actions */}
      <div className="flex items-center gap-3">
        <button onClick={() => nav(-1)} className="btn-ghost flex items-center gap-1.5">
          <ArrowLeft size={14} /> Back
        </button>
        <span className="font-mono text-xs text-accent font-semibold">{incident.number}</span>
        <div className="ml-auto flex gap-2">
          <button onClick={loadIncident} className="btn-ghost flex items-center gap-1.5">
            <RefreshCw size={14} className={polling ? "animate-spin" : ""} />
            {polling ? "Polling…" : "Refresh"}
          </button>
          <button
            onClick={handleRun}
            disabled={running || polling}
            className="btn-primary flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Play size={14} />
            {running ? "Starting…" : polling ? "Running…" : "Run AI Pipeline"}
          </button>
        </div>
      </div>

      {/* Incident form — ServiceNow-style layout */}
      <div className="card p-5 grid grid-cols-2 gap-x-8 gap-y-5 md:grid-cols-3">
        <div className="col-span-full">
          <p className="field-label">Short Description</p>
          <p className="text-base font-medium text-snow-900 mt-0.5">{incident.short_description}</p>
        </div>

        <Field label="Number">{incident.number}</Field>
        <Field label="State">
          <StateBadge state={incident.state} />
        </Field>
        <Field label="Impact">{incident.impact || "—"}</Field>
        <Field label="Urgency">
          <UrgencyBadge urgency={incident.urgency} />
        </Field>
        <Field label="Category">
          <span className="capitalize">{incident.category || "—"}</span>
        </Field>
        <Field label="Assignment Group">{incident.assignment_group || "—"}</Field>

        <div className="col-span-full border-t border-snow-100 pt-4">
          <p className="field-label mb-2">Description</p>
          <p className="text-sm text-snow-700 whitespace-pre-wrap leading-relaxed">
            {incident.description || "—"}
          </p>
        </div>

        {incident.resolution && (
          <div className="col-span-full">
            <p className="field-label mb-1">Resolution</p>
            <p className="text-sm text-snow-700 whitespace-pre-wrap leading-relaxed">{incident.resolution}</p>
          </div>
        )}

        {incident.work_notes && (
          <div className="col-span-full">
            <p className="field-label mb-1">Work Notes</p>
            <pre className="text-xs font-mono bg-snow-50 border border-snow-200 rounded p-3 whitespace-pre-wrap text-snow-700">
              {incident.work_notes}
            </pre>
          </div>
        )}
      </div>

      {/* AI Predictions */}
      {(incident.category_pred || incident.decision) && (
        <div className="card p-5 space-y-4">
          <h2 className="text-sm font-semibold text-snow-700 flex items-center gap-2">
            AI Predictions
          </h2>
          <div className="grid grid-cols-2 gap-x-8 gap-y-4 md:grid-cols-4">
            <Field label="Predicted Category">
              <span className="capitalize">{incident.category_pred || "—"}</span>
            </Field>
            <Field label="Predicted Urgency">
              {incident.urgency_pred ? <UrgencyBadge urgency={incident.urgency_pred} /> : "—"}
            </Field>
            <Field label="Predicted Group">{incident.assignment_group_pred || "—"}</Field>
            <Field label="AI Decision">
              {incident.decision ? <DecisionBadge decision={incident.decision} /> : "—"}
            </Field>
          </div>
          {incident.grounding_score !== null && (
            <div>
              <p className="field-label mb-2">Grounding Score</p>
              <div className="max-w-xs">
                <GroundingBar score={incident.grounding_score} />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Agent Trace */}
      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-snow-700">Agent Trace</h2>
        {polling && trace.length === 0 && (
          <div className="card px-4 py-6 flex items-center gap-3 text-snow-500 text-sm">
            <RefreshCw size={16} className="animate-spin text-accent" />
            Pipeline running — waiting for trace…
          </div>
        )}
        <TraceViewer trace={trace} decision={decision} groundingScore={groundingScore} />
      </div>
    </div>
  );
}
