import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { RefreshCw, Plus, Search } from "lucide-react";
import { api, type Incident } from "../api/client";
import { UrgencyBadge } from "../components/UrgencyBadge";
import { StateBadge } from "../components/StateBadge";
import { DecisionBadge } from "../components/DecisionBadge";

const FILTERS = ["all", "open", "in_progress", "resolved"];

export function IncidentList() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [stateFilter, setStateFilter] = useState("all");
  const [search, setSearch] = useState("");
  const nav = useNavigate();

  const load = async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = { limit: "200" };
      if (stateFilter !== "all") params.state = stateFilter;
      const data = await api.listIncidents(params);
      setIncidents(data.result);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [stateFilter]);

  const filtered = incidents.filter((i) =>
    !search ||
    i.number.toLowerCase().includes(search.toLowerCase()) ||
    i.short_description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-snow-400" />
          <input
            className="w-full pl-9 pr-3 py-2 text-sm border border-snow-200 rounded bg-white focus:outline-none focus:ring-2 focus:ring-accent/40"
            placeholder="Search number or description…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex gap-1 bg-snow-100 rounded p-1">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setStateFilter(f)}
              className={`px-3 py-1 text-xs font-medium rounded capitalize transition-colors cursor-pointer ${
                stateFilter === f
                  ? "bg-white text-snow-900 shadow-sm"
                  : "text-snow-500 hover:text-snow-700"
              }`}
            >
              {f.replace("_", " ")}
            </button>
          ))}
        </div>

        <button onClick={load} className="btn-ghost flex items-center gap-1.5" title="Refresh">
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-snow-50 border-b border-snow-200 text-xs text-snow-500 font-semibold uppercase tracking-wide">
              <th className="px-4 py-3 text-left">Number</th>
              <th className="px-4 py-3 text-left">Short Description</th>
              <th className="px-4 py-3 text-left">Category</th>
              <th className="px-4 py-3 text-left">Urgency</th>
              <th className="px-4 py-3 text-left">State</th>
              <th className="px-4 py-3 text-left">AI Decision</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-snow-100">
            {loading && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-snow-400">
                  Loading…
                </td>
              </tr>
            )}
            {!loading && filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-snow-400">
                  No incidents found.
                </td>
              </tr>
            )}
            {filtered.map((inc) => (
              <tr
                key={inc.sys_id}
                onClick={() => nav(`/console/${inc.sys_id}`)}
                className="hover:bg-accent-light/30 cursor-pointer transition-colors"
              >
                <td className="px-4 py-3 font-mono text-xs text-accent font-medium">{inc.number}</td>
                <td className="px-4 py-3 max-w-xs truncate">{inc.short_description}</td>
                <td className="px-4 py-3 capitalize text-snow-600">{inc.category || "—"}</td>
                <td className="px-4 py-3">
                  <UrgencyBadge urgency={inc.urgency} />
                </td>
                <td className="px-4 py-3">
                  <StateBadge state={inc.state} />
                </td>
                <td className="px-4 py-3">
                  {inc.decision ? <DecisionBadge decision={inc.decision} /> : <span className="text-snow-300">—</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-snow-400">
        Showing {filtered.length} of {incidents.length} incidents
      </p>
    </div>
  );
}
