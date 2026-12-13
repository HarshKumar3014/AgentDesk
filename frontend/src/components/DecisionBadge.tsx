import clsx from "clsx";

export function DecisionBadge({ decision }: { decision: string }) {
  if (!decision) return null;
  const isResolve = decision === "auto_resolve";
  return (
    <span
      className={clsx(
        "badge",
        isResolve
          ? "bg-green-100 text-green-800 border border-green-200"
          : "bg-orange-100 text-orange-800 border border-orange-200"
      )}
    >
      {isResolve ? "Auto-resolved" : "Escalated"}
    </span>
  );
}
