import clsx from "clsx";

const CONFIG: Record<string, string> = {
  open: "bg-sky-100 text-sky-800 border border-sky-200",
  in_progress: "bg-yellow-100 text-yellow-800 border border-yellow-200",
  resolved: "bg-green-100 text-green-800 border border-green-200",
  closed: "bg-snow-100 text-snow-600 border border-snow-200",
};

export function StateBadge({ state }: { state: string }) {
  return (
    <span className={clsx("badge capitalize", CONFIG[state] ?? "bg-snow-100 text-snow-600")}>
      {state.replace("_", " ")}
    </span>
  );
}
