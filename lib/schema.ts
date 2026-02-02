import { z } from "zod";

// Input schema for API request
export const ReviewRequestSchema = z.object({
  text: z.string().min(1, "Text cannot be empty"),
  artifactType: z.enum([
    "PRD",
    "Feature spec",
    "User story",
    "Release notes",
    "Landing page copy",
  ]),
  persona: z.enum([
    "QA Engineer",
    "PM",
    "UX Writer",
    "Security & Privacy",
  ]),
  strictness: z.enum(["Gentle", "Normal", "Brutal"]),
});

export type ReviewRequest = z.infer<typeof ReviewRequestSchema>;

// Output schema for Review response
export const VerdictSchema = z.object({
  status: z.enum(["ready", "needs_work", "not_ready"]),
  confidence: z.number().min(0).max(100),
  top_reasons: z.array(z.string()).min(3).max(5),
});

export const ScoreSchema = z.object({
  total: z.number().min(0).max(100),
  clarity: z.number().min(0).max(30),
  testability: z.number().min(0).max(20),
  edge_cases: z.number().min(0).max(20),
  risks: z.number().min(0).max(15),
  metrics: z.number().min(0).max(15),
  notes: z.array(z.string()),
});

export const AmbiguitySchema = z.object({
  item: z.string(),
  why_it_matters: z.string(),
  suggested_fix: z.string(),
});

export const MissingInfoSchema = z.object({
  item: z.string(),
  why_it_matters: z.string(),
  suggested_fix: z.string(),
});

export const EdgeCaseSchema = z.object({
  case: z.string(),
  impact: z.string(),
  test_idea: z.string(),
});

export const RiskSchema = z.object({
  risk: z.string(),
  severity: z.enum(["low", "medium", "high"]),
  mitigation: z.string(),
});

export const TestPlanSchema = z.object({
  smoke: z.array(z.string()),
  regression_areas: z.array(z.string()),
  instrumentation_metrics: z.array(z.string()),
});

export const RewriteSchema = z.object({
  original_excerpt: z.string(),
  rewritten_version: z.string(),
  rationale: z.string(),
});

export const ReviewSchema = z.object({
  verdict: VerdictSchema,
  score: ScoreSchema,
  ambiguities: z.array(AmbiguitySchema),
  missing_info: z.array(MissingInfoSchema),
  edge_cases: z.array(EdgeCaseSchema),
  risks: z.array(RiskSchema),
  acceptance_criteria: z.array(z.string()),
  test_plan: TestPlanSchema,
  questions: z.array(z.string()),
  rewrites: z.array(RewriteSchema),
});

export type Review = z.infer<typeof ReviewSchema>;
export type Verdict = z.infer<typeof VerdictSchema>;
export type Score = z.infer<typeof ScoreSchema>;
export type Risk = z.infer<typeof RiskSchema>;

