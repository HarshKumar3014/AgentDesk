import clsx from "clsx";

export function GroundingBar({ score, threshold = 0.6 }: { score: number; threshold?: number }) {
  const pct = Math.round(score * 100);
  const above = score >= threshold;
  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 h-2 bg-snow-100 rounded-full overflow-hidden">
        <div
          className={clsx(
            "h-full rounded-full transition-all duration-500",
            above ? "bg-green-500" : "bg-orange-400"
          )}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className={clsx("text-xs font-mono font-medium tabular-nums", above ? "text-green-700" : "text-orange-600")}>
        {score.toFixed(3)}
      </span>
    </div>
  );
}
