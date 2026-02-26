"use client";

interface ScoreBadgeProps {
  score: number;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
}

export default function ScoreBadge({ score, size = "md", showLabel = false }: ScoreBadgeProps) {
  const getColor = (s: number) => {
    if (s >= 70) return { bg: "bg-emerald-100", text: "text-emerald-700", ring: "ring-emerald-500/30" };
    if (s >= 55) return { bg: "bg-blue-100", text: "text-blue-700", ring: "ring-blue-500/30" };
    if (s >= 40) return { bg: "bg-amber-100", text: "text-amber-700", ring: "ring-amber-500/30" };
    return { bg: "bg-gray-100", text: "text-gray-600", ring: "ring-gray-500/20" };
  };

  const sizeClass = {
    sm: "w-8 h-8 text-xs",
    md: "w-11 h-11 text-sm font-semibold",
    lg: "w-14 h-14 text-lg font-bold",
  };

  const colors = getColor(score);

  return (
    <div className="flex items-center gap-2">
      <div
        className={`${sizeClass[size]} ${colors.bg} ${colors.text} ring-1 ${colors.ring} rounded-full flex items-center justify-center`}
      >
        {Math.round(score)}
      </div>
      {showLabel && (
        <span className={`text-xs ${colors.text} font-medium`}>
          {score >= 70 ? "Excellent" : score >= 55 ? "Strong" : score >= 40 ? "Average" : "Below Avg"}
        </span>
      )}
    </div>
  );
}
