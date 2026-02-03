"use client";

import type { Review } from "@/lib/schema";
import { ScoreBar } from "./ScoreBar";
import {
  getStatusColor,
  getSeverityColor,
  formatJiraChecklist,
} from "@/lib/formatters";

interface ResultCardProps {
  review: Review;
}

export function ResultCard({ review }: ResultCardProps) {
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    // You could add a toast notification here
  };

  return (
    <div className="space-y-6">
      {/* Verdict & Score Section */}
      <div className="bg-gray-900 rounded-lg shadow-md p-6 border border-gray-800">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <span
              className={`px-4 py-2 rounded-lg font-semibold border ${getStatusColor(
                review.verdict.status
              )}`}
            >
              {review.verdict.status.replace("_", " ").toUpperCase()}
            </span>
            <span className="text-sm text-gray-400">
              Confidence: {review.verdict.confidence}%
            </span>
          </div>
          <div className="text-right">
            <div className="text-4xl font-bold text-gray-100">
              {review.score.total}
            </div>
            <div className="text-sm text-gray-500">/ 100</div>
          </div>
        </div>

        <div className="mb-4">
          <h3 className="font-semibold mb-2 text-gray-200">Top Reasons:</h3>
          <ul className="list-disc list-inside space-y-1 text-sm text-gray-400">
            {review.verdict.top_reasons.map((reason, idx) => (
              <li key={idx}>{reason}</li>
            ))}
          </ul>
        </div>

        <div className="mt-4 pt-4 border-t border-gray-800">
          <h3 className="font-semibold mb-3 text-gray-200">Score Breakdown:</h3>
          <ScoreBar label="Clarity" score={review.score.clarity} max={30} />
          <ScoreBar
            label="Testability"
            score={review.score.testability}
            max={20}
          />
          <ScoreBar
            label="Edge Cases"
            score={review.score.edge_cases}
            max={20}
          />
          <ScoreBar label="Risks" score={review.score.risks} max={15} />
          <ScoreBar label="Metrics" score={review.score.metrics} max={15} />
          {review.score.notes.length > 0 && (
            <div className="mt-3 text-sm text-gray-400">
              <strong>Notes:</strong>
              <ul className="list-disc list-inside mt-1">
                {review.score.notes.map((note, idx) => (
                  <li key={idx}>{note}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Ambiguities */}
      {review.ambiguities.length > 0 && (
        <div className="bg-gray-900 rounded-lg shadow-md p-6 border border-gray-800">
          <h2 className="text-xl font-bold mb-4 text-gray-100">
            Ambiguities
          </h2>
          <div className="space-y-4">
            {review.ambiguities.map((item, idx) => (
              <div key={idx} className="border-l-4 border-yellow-500 pl-4">
                <p className="font-semibold text-gray-100">{item.item}</p>
                <p className="text-sm text-gray-400 mt-1">
                  <strong>Why it matters:</strong> {item.why_it_matters}
                </p>
                <p className="text-sm text-gray-400 mt-1">
                  <strong>Suggested fix:</strong> {item.suggested_fix}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Missing Info */}
      {review.missing_info.length > 0 && (
        <div className="bg-gray-900 rounded-lg shadow-md p-6 border border-gray-800">
          <h2 className="text-xl font-bold mb-4 text-gray-100">
            Missing Information
          </h2>
          <div className="space-y-4">
            {review.missing_info.map((item, idx) => (
              <div key={idx} className="border-l-4 border-orange-500 pl-4">
                <p className="font-semibold text-gray-100">{item.item}</p>
                <p className="text-sm text-gray-400 mt-1">
                  <strong>Why it matters:</strong> {item.why_it_matters}
                </p>
                <p className="text-sm text-gray-400 mt-1">
                  <strong>Suggested fix:</strong> {item.suggested_fix}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Edge Cases */}
      {review.edge_cases.length > 0 && (
        <div className="bg-gray-900 rounded-lg shadow-md p-6 border border-gray-800">
          <h2 className="text-xl font-bold mb-4 text-gray-100">Edge Cases</h2>
          <div className="space-y-4">
            {review.edge_cases.map((item, idx) => (
              <div key={idx} className="border-l-4 border-blue-500 pl-4">
                <p className="font-semibold text-gray-100">{item.case}</p>
                <p className="text-sm text-gray-400 mt-1">
                  <strong>Impact:</strong> {item.impact}
                </p>
                <p className="text-sm text-gray-400 mt-1">
                  <strong>Test idea:</strong> {item.test_idea}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Risks */}
      {review.risks.length > 0 && (
        <div className="bg-gray-900 rounded-lg shadow-md p-6 border border-gray-800">
          <h2 className="text-xl font-bold mb-4 text-gray-100">Risks</h2>
          <div className="space-y-4">
            {review.risks.map((risk, idx) => (
              <div key={idx} className="border-l-4 border-red-500 pl-4">
                <div className="flex items-center gap-2 mb-2">
                  <span
                    className={`px-2 py-1 rounded text-xs font-semibold border ${getSeverityColor(
                      risk.severity
                    )}`}
                  >
                    {risk.severity.toUpperCase()}
                  </span>
                  <p className="font-semibold text-gray-100">{risk.risk}</p>
                </div>
                <p className="text-sm text-gray-400 mt-1">
                  <strong>Mitigation:</strong> {risk.mitigation}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Acceptance Criteria */}
      {review.acceptance_criteria.length > 0 && (
        <div className="bg-gray-900 rounded-lg shadow-md p-6 border border-gray-800">
          <h2 className="text-xl font-bold mb-4 text-gray-100">
            Acceptance Criteria
          </h2>
          <ul className="list-disc list-inside space-y-2 text-gray-300">
            {review.acceptance_criteria.map((criterion, idx) => (
              <li key={idx}>{criterion}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Test Plan */}
      <div className="bg-gray-900 rounded-lg shadow-md p-6 border border-gray-800">
        <h2 className="text-xl font-bold mb-4 text-gray-100">Test Plan</h2>
        <div className="space-y-4">
          {review.test_plan.smoke.length > 0 && (
            <div>
              <h3 className="font-semibold text-gray-200 mb-2">Smoke Tests</h3>
              <ul className="list-disc list-inside space-y-1 text-sm text-gray-400">
                {review.test_plan.smoke.map((test, idx) => (
                  <li key={idx}>{test}</li>
                ))}
              </ul>
            </div>
          )}
          {review.test_plan.regression_areas.length > 0 && (
            <div>
              <h3 className="font-semibold text-gray-200 mb-2">
                Regression Areas
              </h3>
              <ul className="list-disc list-inside space-y-1 text-sm text-gray-400">
                {review.test_plan.regression_areas.map((area, idx) => (
                  <li key={idx}>{area}</li>
                ))}
              </ul>
            </div>
          )}
          {review.test_plan.instrumentation_metrics.length > 0 && (
            <div>
              <h3 className="font-semibold text-gray-200 mb-2">
                Instrumentation Metrics
              </h3>
              <ul className="list-disc list-inside space-y-1 text-sm text-gray-400">
                {review.test_plan.instrumentation_metrics.map((metric, idx) => (
                  <li key={idx}>{metric}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Questions */}
      {review.questions.length > 0 && (
        <div className="bg-gray-900 rounded-lg shadow-md p-6 border border-gray-800">
          <h2 className="text-xl font-bold mb-4 text-gray-100">
            Questions to Ask Before Shipping
          </h2>
          <ul className="list-disc list-inside space-y-2 text-gray-300">
            {review.questions.map((question, idx) => (
              <li key={idx}>{question}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Rewrites */}
      {review.rewrites.length > 0 && (
        <div className="bg-gray-900 rounded-lg shadow-md p-6 border border-gray-800">
          <h2 className="text-xl font-bold mb-4 text-gray-100">
            Rewrite Suggestions
          </h2>
          <div className="space-y-4">
            {review.rewrites.map((rewrite, idx) => (
              <div key={idx} className="border-l-4 border-purple-500 pl-4">
                <div className="mb-2">
                  <p className="text-sm font-semibold text-gray-400">
                    Original:
                  </p>
                  <p className="text-sm text-gray-300 italic">
                    {rewrite.original_excerpt}
                  </p>
                </div>
                <div className="mb-2">
                  <p className="text-sm font-semibold text-gray-400">
                    Rewritten:
                  </p>
                  <p className="text-sm text-gray-100">
                    {rewrite.rewritten_version}
                  </p>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  <strong>Rationale:</strong> {rewrite.rationale}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="bg-gray-900 rounded-lg shadow-md p-6 border border-gray-800">
        <div className="flex gap-3">
          <button
            onClick={() => copyToClipboard(JSON.stringify(review, null, 2))}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Copy JSON
          </button>
          <button
            onClick={() => copyToClipboard(formatJiraChecklist(review))}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            Copy Jira Checklist
          </button>
        </div>
      </div>
    </div>
  );
}

