const BASE = import.meta.env.VITE_API_URL || "";

async function req<T>(method: string, path: string, body?: unknown): Promise<T> {
  const r = await fetch(`${BASE}${path}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!r.ok) throw new Error(`${method} ${path} → ${r.status}`);
  return r.json();
}

export interface Incident {
  sys_id: string;
  number: string;
  short_description: string;
  description: string;
  category: string;
  urgency: string;
  impact: string;
  assignment_group: string;
  state: string;
  resolution: string;
  close_notes: string;
  work_notes: string;
  category_pred: string;
  urgency_pred: string;
  assignment_group_pred: string;
  grounding_score: number | null;
  decision: string;
  trace: TraceEntry[];
  sys_created_on: string;
  sys_updated_on: string;
}

export interface TraceEntry {
  agent: string;
  input: Record<string, unknown>;
  reasoning: string;
  output: Record<string, unknown>;
}

export interface ListResult {
  result: Incident[];
}

export interface SingleResult {
  result: Incident;
}

export interface TraceResult {
  sys_id: string;
  decision: string | null;
  grounding_score: number | null;
  trace: TraceEntry[];
}

export interface RetrievedDoc {
  score: number;
  resolution_notes: string;
  resolution: string;
  category: string;
  urgency: number | null;
  number: string;
  text?: string;
}

export interface TriageResult {
  sys_id: string;
  number: string;
  short_description: string;
  description: string;
  category_pred: string | null;
  urgency_pred: number | null;
  assignment_group_pred: string | null;
  draft_resolution: string | null;
  retrieved_docs: RetrievedDoc[];
  grounding_score: number;
  grounding_threshold: number;
  grounded: boolean;
  decision: string | null;
  trace: TraceEntry[];
}

export const api = {
  listIncidents: (params?: Record<string, string>) => {
    const qs = params ? "?" + new URLSearchParams(params).toString() : "";
    return req<ListResult>("GET", `/api/now/table/incident${qs}`);
  },
  getIncident: (sys_id: string) =>
    req<SingleResult>("GET", `/api/now/table/incident/${sys_id}`),
  createIncident: (body: Partial<Incident>) =>
    req<SingleResult>("POST", "/api/now/table/incident", body),
  updateIncident: (sys_id: string, body: Partial<Incident>) =>
    req<SingleResult>("PATCH", `/api/now/table/incident/${sys_id}`, body),
  runPipeline: (sys_id: string) =>
    req<{ status: string; sys_id: string }>("POST", `/pipeline/run/${sys_id}`),
  getTrace: (sys_id: string) =>
    req<TraceResult>("GET", `/pipeline/trace/${sys_id}`),
  triage: (short_description: string, description: string) =>
    req<TriageResult>("POST", "/pipeline/triage", { short_description, description }),
};
