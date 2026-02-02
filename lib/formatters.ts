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
      return "bg-green-100 text-green-800 border-green-300";
    case "needs_work":
      return "bg-yellow-100 text-yellow-800 border-yellow-300";
    case "not_ready":
      return "bg-red-100 text-red-800 border-red-300";
  }
}

export function getSeverityColor(severity: "low" | "medium" | "high"): string {
  switch (severity) {
    case "low":
      return "bg-blue-100 text-blue-800 border-blue-300";
    case "medium":
      return "bg-yellow-100 text-yellow-800 border-yellow-300";
    case "high":
      return "bg-red-100 text-red-800 border-red-300";
  }
}

export function getScoreColor(score: number): string {
  if (score >= 80) return "bg-green-500";
  if (score >= 60) return "bg-yellow-500";
  return "bg-red-500";
}

