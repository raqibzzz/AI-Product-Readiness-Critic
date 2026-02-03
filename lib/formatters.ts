import type { Review } from "./schema";

export function formatJiraChecklist(review: Review): string {
  const lines: string[] = [];

  lines.push("=== Acceptance Criteria ===");
  review.acceptance_criteria.forEach((criterion, idx) => {
    lines.push(`- [ ] ${criterion}`);
  });

  lines.push("\n=== Top Risks ===");
  const highRisks = review.risks
    .filter((r) => r.severity === "high")
    .slice(0, 5);
  const mediumRisks = review.risks
    .filter((r) => r.severity === "medium")
    .slice(0, 3);

  [...highRisks, ...mediumRisks].forEach((risk) => {
    lines.push(`- [ ] [${risk.severity.toUpperCase()}] ${risk.risk}`);
    lines.push(`  Mitigation: ${risk.mitigation}`);
  });

  lines.push("\n=== Key Questions ===");
  review.questions.slice(0, 5).forEach((question) => {
    lines.push(`- [ ] ${question}`);
  });

  lines.push("\n=== Critical Missing Info ===");
  review.missing_info.slice(0, 5).forEach((info) => {
    lines.push(`- [ ] ${info.item}`);
  });

  return lines.join("\n");
}

export function getStatusColor(status: "ready" | "needs_work" | "not_ready"): string {
  switch (status) {
    case "ready":
      return "bg-green-900/50 text-green-300 border-green-700";
    case "needs_work":
      return "bg-yellow-900/50 text-yellow-300 border-yellow-700";
    case "not_ready":
      return "bg-red-900/50 text-red-300 border-red-700";
  }
}

export function getSeverityColor(severity: "low" | "medium" | "high"): string {
  switch (severity) {
    case "low":
      return "bg-blue-900/50 text-blue-300 border-blue-700";
    case "medium":
      return "bg-yellow-900/50 text-yellow-300 border-yellow-700";
    case "high":
      return "bg-red-900/50 text-red-300 border-red-700";
  }
}

export function getScoreColor(score: number): string {
  if (score >= 80) return "bg-green-500";
  if (score >= 60) return "bg-yellow-500";
  return "bg-red-500";
}

