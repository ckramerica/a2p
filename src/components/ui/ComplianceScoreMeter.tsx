import { cn } from "@/lib/utils";

interface ComplianceScoreMeterProps {
  score: number;
  className?: string;
}

export function ComplianceScoreMeter({
  score,
  className,
}: ComplianceScoreMeterProps) {
  const getColor = (s: number) => {
    if (s >= 90) return "bg-green-500";
    if (s >= 75) return "bg-blue-500";
    if (s >= 60) return "bg-yellow-500";
    if (s >= 40) return "bg-orange-500";
    return "bg-red-500";
  };

  const getLabel = (s: number) => {
    if (s >= 90) return { text: "Excellent", color: "text-green-700" };
    if (s >= 75) return { text: "Good", color: "text-blue-700" };
    if (s >= 60) return { text: "Fair", color: "text-yellow-700" };
    if (s >= 40) return { text: "Poor", color: "text-orange-700" };
    return { text: "Critical", color: "text-red-700" };
  };

  const label = getLabel(score);

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-gray-700">
          Compliance Score
        </span>
        <div className="flex items-center gap-2">
          <span className={cn("text-sm font-semibold", label.color)}>
            {label.text}
          </span>
          <span className="text-2xl font-bold text-gray-900">{score}</span>
          <span className="text-sm text-gray-500">/100</span>
        </div>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-3">
        <div
          className={cn("h-3 rounded-full transition-all duration-500", getColor(score))}
          style={{ width: `${score}%` }}
        />
      </div>
    </div>
  );
}
