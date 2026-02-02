import OpenAI from "openai";
import { z } from "zod";
import { ReviewSchema, type ReviewRequest } from "./schema";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

function getPersonaPrompt(persona: string): string {
  const prompts: Record<string, string> = {
    "QA Engineer":
      "Focus on testability, edge cases, missing test scenarios, and gaps in acceptance criteria. Be thorough about what cannot be tested or verified.",
    PM: "Focus on business value, success metrics, user outcomes, and requirements clarity. Identify missing KPIs and unclear value propositions.",
    "UX Writer":
      "Focus on clarity, messaging consistency, user understanding, and communication gaps. Identify ambiguous language and unclear user instructions.",
    "Security & Privacy":
      "Focus on data handling, permissions, security boundaries, privacy implications, and access control. Identify missing security considerations.",
  };
  return prompts[persona] || prompts["QA Engineer"];
}

function getStrictnessPrompt(strictness: string): string {
  const prompts: Record<string, string> = {
    Gentle:
      "Be constructive and lenient. Only flag critical issues. Assume good intentions and minor gaps are acceptable.",
    Normal:
      "Be balanced. Flag significant issues and ambiguities. Be thorough but fair.",
    Brutal:
      "Be extremely critical. Flag every ambiguity, missing detail, and potential issue. Assume nothing and question everything.",
  };
  return prompts[strictness] || prompts["Normal"];
}

function buildPrompt(request: ReviewRequest): string {
  const personaPrompt = getPersonaPrompt(request.persona);
  const strictnessPrompt = getStrictnessPrompt(request.strictness);

  return `You are a skeptical product readiness reviewer. Your job is to evaluate the following ${request.artifactType} and provide a structured readiness assessment.

${personaPrompt}

${strictnessPrompt}

CRITICAL RULES:
- Only use information explicitly stated in the user's text. Do NOT invent or assume features, behaviors, or details.
- If something is unclear or missing, list it under missing_info or ambiguities.
- Keep all strings concise and actionable.
- Return ONLY valid JSON matching the exact schema. No markdown, no explanations outside the JSON.

User's ${request.artifactType}:
---
${request.text}
---

Return a JSON object with this exact structure:
{
  "verdict": {
    "status": "ready" | "needs_work" | "not_ready",
    "confidence": 0-100,
    "top_reasons": ["reason1", "reason2", "reason3", "reason4", "reason5"]
  },
  "score": {
    "total": 0-100,
    "clarity": 0-30,
    "testability": 0-20,
    "edge_cases": 0-20,
    "risks": 0-15,
    "metrics": 0-15,
    "notes": ["note1", "note2"]
  },
  "ambiguities": [
    {
      "item": "what is ambiguous",
      "why_it_matters": "why this matters",
      "suggested_fix": "how to fix it"
    }
  ],
  "missing_info": [
    {
      "item": "what is missing",
      "why_it_matters": "why this matters",
      "suggested_fix": "how to fix it"
    }
  ],
  "edge_cases": [
    {
      "case": "edge case description",
      "impact": "what happens if not handled",
      "test_idea": "how to test this"
    }
  ],
  "risks": [
    {
      "risk": "risk description",
      "severity": "low" | "medium" | "high",
      "mitigation": "how to mitigate"
    }
  ],
  "acceptance_criteria": ["criterion1", "criterion2"],
  "test_plan": {
    "smoke": ["test1", "test2"],
    "regression_areas": ["area1", "area2"],
    "instrumentation_metrics": ["metric1", "metric2"]
  },
  "questions": ["question1", "question2"],
  "rewrites": [
    {
      "original_excerpt": "original text",
      "rewritten_version": "improved version",
      "rationale": "why this is better"
    }
  ]
}

Return ONLY the JSON object, nothing else.`;
}

export async function generateReview(
  request: ReviewRequest,
  retryOnError = true
): Promise<Review> {
  const prompt = buildPrompt(request);

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "You are a precise JSON generator. Always return valid JSON only, no markdown, no explanations.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature: 0.3,
      response_format: { type: "json_object" },
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error("No response content from OpenAI");
    }

    // Parse JSON
    let parsed: unknown;
    try {
      parsed = JSON.parse(content);
    } catch (parseError) {
      throw new Error(`Failed to parse JSON: ${parseError}`);
    }

    // Validate with zod
    const validated = ReviewSchema.parse(parsed);
    return validated;
  } catch (error) {
    // If validation fails and we haven't retried, try once more with a repair prompt
    if (retryOnError && error instanceof z.ZodError) {
      console.warn("Validation failed, attempting repair...", error);
      return generateReviewRepair(request);
    }
    throw error;
  }
}

async function generateReviewRepair(
  request: ReviewRequest
): Promise<Review> {
  const personaPrompt = getPersonaPrompt(request.persona);
  const strictnessPrompt = getStrictnessPrompt(request.strictness);

  const repairPrompt = `The previous response was invalid JSON. Please review the following ${request.artifactType} and return ONLY valid JSON matching this exact schema.

${personaPrompt}

${strictnessPrompt}

User's ${request.artifactType}:
---
${request.text}
---

Return JSON with this exact structure:
{
  "verdict": { "status": "ready" | "needs_work" | "not_ready", "confidence": 0-100, "top_reasons": ["string"] },
  "score": { "total": 0-100, "clarity": 0-30, "testability": 0-20, "edge_cases": 0-20, "risks": 0-15, "metrics": 0-15, "notes": ["string"] },
  "ambiguities": [{ "item": "string", "why_it_matters": "string", "suggested_fix": "string" }],
  "missing_info": [{ "item": "string", "why_it_matters": "string", "suggested_fix": "string" }],
  "edge_cases": [{ "case": "string", "impact": "string", "test_idea": "string" }],
  "risks": [{ "risk": "string", "severity": "low" | "medium" | "high", "mitigation": "string" }],
  "acceptance_criteria": ["string"],
  "test_plan": { "smoke": ["string"], "regression_areas": ["string"], "instrumentation_metrics": ["string"] },
  "questions": ["string"],
  "rewrites": [{ "original_excerpt": "string", "rewritten_version": "string", "rationale": "string" }]
}

Return ONLY the JSON, nothing else.`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "You are a precise JSON generator. Return ONLY valid JSON matching the schema exactly.",
        },
        {
          role: "user",
          content: repairPrompt,
        },
      ],
      temperature: 0.1,
      response_format: { type: "json_object" },
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error("No response content from OpenAI repair attempt");
    }

    const parsed = JSON.parse(content);
    return ReviewSchema.parse(parsed);
  } catch (error) {
    throw new Error(
      `Failed to repair and validate response: ${error instanceof Error ? error.message : String(error)}`
    );
  }
}

