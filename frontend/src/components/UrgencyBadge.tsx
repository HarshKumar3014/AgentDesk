import clsx from "clsx";

const CONFIG: Record<string, { label: string; cls: string }> = {
  "1": { label: "1 — Critical", cls: "bg-red-100 text-red-800 border border-red-200" },
  "2": { label: "2 — High", cls: "bg-orange-100 text-orange-800 border border-orange-200" },
  "3": { label: "3 — Medium", cls: "bg-blue-100 text-blue-800 border border-blue-200" },
};

export function UrgencyBadge({ urgency }: { urgency: string }) {
  const cfg = CONFIG[urgency] ?? { label: urgency || "—", cls: "bg-snow-100 text-snow-600" };
  return <span className={clsx("badge", cfg.cls)}>{cfg.label}</span>;
}
