import type { ScoreResult } from "@/types/og";

interface Props {
  score: ScoreResult;
}

const gradeConfig = {
  A: {
    label: "Share-ready",
    bg: "bg-green-50",
    border: "border-green-100",
    text: "text-green-700",
    badgeBg: "bg-green-100",
    badgeText: "text-green-800",
    barColor: "bg-green-500",
  },
  B: {
    label: "Good, minor fixes",
    bg: "bg-blue-50",
    border: "border-blue-100",
    text: "text-blue-700",
    badgeBg: "bg-blue-100",
    badgeText: "text-blue-800",
    barColor: "bg-blue-500",
  },
  C: {
    label: "Needs work",
    bg: "bg-amber-50",
    border: "border-amber-100",
    text: "text-amber-700",
    badgeBg: "bg-amber-100",
    badgeText: "text-amber-800",
    barColor: "bg-amber-500",
  },
  D: {
    label: "Won't preview well",
    bg: "bg-red-50",
    border: "border-red-100",
    text: "text-red-700",
    badgeBg: "bg-red-100",
    badgeText: "text-red-800",
    barColor: "bg-red-500",
  },
};

export default function ScoreCard({ score }: Props) {
  const config = gradeConfig[score.grade];
  const percentage = Math.round((score.total / score.maxTotal) * 100);

  return (
    <div className={`rounded-2xl border p-6 ${config.bg} ${config.border}`}>
      {/* Top row — grade + score */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div
            className={`w-14 h-14 rounded-2xl flex items-center justify-center ${config.badgeBg}`}
          >
            <span className={`text-2xl font-bold ${config.badgeText}`}>
              {score.grade}
            </span>
          </div>
          <div>
            <p className={`text-sm font-medium ${config.text}`}>
              {config.label}
            </p>
            <p className="text-xs text-gray-400 mt-0.5">
              {score.total} / {score.maxTotal} points
            </p>
          </div>
        </div>
        <span className={`text-3xl font-bold ${config.text}`}>
          {percentage}%
        </span>
      </div>

      {/* Progress bar */}
      <div className="w-full bg-white rounded-full h-2 mb-6 overflow-hidden">
        <div
          className={`h-2 rounded-full transition-all duration-500 ${config.barColor}`}
          style={{ width: `${percentage}%` }}
        />
      </div>

      {/* Checks list */}
      <div className="flex flex-col gap-2">
        {score.checks.map((check) => (
          <div
            key={check.id}
            className="flex items-start gap-3 bg-white rounded-xl px-4 py-3 border border-white"
          >
            {/* pass/fail icon */}
            <div
              className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                check.passed ? "bg-green-100" : "bg-red-100"
              }`}
            >
              {check.passed ? (
                <svg
                  className="w-3 h-3 text-green-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={3}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              ) : (
                <svg
                  className="w-3 h-3 text-red-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={3}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              )}
            </div>

            {/* label + message */}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-800">{check.label}</p>
              <p
                className={`text-xs mt-0.5 leading-relaxed ${
                  check.passed ? "text-gray-400" : "text-red-500"
                }`}
              >
                {check.message}
              </p>
            </div>

            {/* points */}
            <span
              className={`text-xs font-medium shrink-0 mt-0.5 ${
                check.passed ? "text-green-600" : "text-gray-300"
              }`}
            >
              {check.points}/{check.maxPoints}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
