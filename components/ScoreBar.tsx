import { getScoreColor } from "@/lib/formatters";

interface ScoreBarProps {
  label: string;
  score: number;
  max: number;
}

export function ScoreBar({ label, score, max }: ScoreBarProps) {
  const percentage = (score / max) * 100;
  const color = getScoreColor(percentage);

  return (
    <div className="mb-3">
      <div className="flex justify-between text-sm mb-1">
        <span className="font-medium text-gray-200">{label}</span>
        <span className="text-gray-400">{score}/{max}</span>
      </div>
      <div className="w-full bg-gray-800 rounded-full h-2.5 overflow-hidden">
        <div
          className={`${color} h-full rounded-full transition-all duration-300`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

