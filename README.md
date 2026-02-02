# AI Product Readiness Critic

A web application that analyzes product specifications (PRDs, feature specs, user stories, release notes, or landing page copy) and provides structured readiness reviews with actionable feedback.

## What It Does

The AI Product Readiness Critic evaluates your product documentation and provides:

- **Verdict**: Ready / Needs work / Not ready with confidence score
- **Readiness Score**: 0-100 total score with breakdowns (clarity, testability, edge cases, risks, metrics)
- **Ambiguities**: Unclear statements and suggested fixes
- **Missing Information**: Gaps in the specification
- **Edge Cases**: Potential edge cases and how to test them
- **Risks**: Identified risks with severity levels and mitigation strategies
- **Acceptance Criteria**: Suggested acceptance criteria
- **Test Plan**: Smoke tests, regression areas, and instrumentation metrics
- **Questions**: Key questions to answer before shipping
- **Rewrite Suggestions**: Optional improvements to wording and clarity

## Quickstart

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   ```bash
   cp .env.example .env
   ```
   Then edit `.env` and add your OpenAI API key:
   ```
   OPENAI_API_KEY=your_api_key_here
   ```

3. **Run the development server:**
   ```bash
   npm run dev
   ```

4. **Open your browser:**
   Navigate to [http://localhost:3000](http://localhost:3000)

5. **Build for production:**
   ```bash
   npm run build
   npm start
   ```

## How Scoring Works

The readiness score is calculated across five dimensions:

- **Clarity (0-30 points)**: How clear and unambiguous the specification is
- **Testability (0-20 points)**: Whether the feature can be adequately tested
- **Edge Cases (0-20 points)**: How well edge cases are identified and handled
- **Risks (0-15 points)**: How well risks are identified and mitigated
- **Metrics (0-15 points)**: Whether success metrics and instrumentation are defined

**Total Score**: Sum of all dimensions (0-100)

The verdict is determined based on the total score and identified issues:
- **Ready**: High score (typically 80+) with minimal critical issues
- **Needs Work**: Moderate score (typically 60-79) or some important gaps
- **Not Ready**: Low score (<60) or critical missing information

## Personas

The reviewer adapts its focus based on the selected persona:

- **QA Engineer**: Focuses on testability, edge cases, missing test scenarios, and gaps in acceptance criteria
- **PM**: Focuses on business value, success metrics, user outcomes, and requirements clarity
- **UX Writer**: Focuses on clarity, messaging consistency, user understanding, and communication gaps
- **Security & Privacy**: Focuses on data handling, permissions, security boundaries, and privacy implications

## Strictness Levels

- **Gentle**: Constructive and lenient. Only flags critical issues. Assumes good intentions.
- **Normal**: Balanced approach. Flags significant issues and ambiguities. Thorough but fair.
- **Brutal**: Extremely critical. Flags every ambiguity, missing detail, and potential issue. Assumes nothing.

## Example Input

```
Feature: User Profile Picture Upload

Users should be able to upload a profile picture. The picture should be displayed on their profile page and in comments.

Technical requirements:
- Maximum file size: 5MB
- Supported formats: JPG, PNG
- Image should be cropped to square
```

## Example Output Snippet

```json
{
  "verdict": {
    "status": "needs_work",
    "confidence": 85,
    "top_reasons": [
      "Missing error handling for failed uploads",
      "No specification for image dimensions or aspect ratio",
      "Unclear what happens if user uploads invalid format"
    ]
  },
  "score": {
    "total": 65,
    "clarity": 18,
    "testability": 12,
    "edge_cases": 10,
    "risks": 8,
    "metrics": 7,
    "notes": [
      "Basic functionality described but lacks detail",
      "Missing error states and edge case handling"
    ]
  },
  "missing_info": [
    {
      "item": "Error handling for failed uploads",
      "why_it_matters": "Users need clear feedback when uploads fail",
      "suggested_fix": "Specify error messages and retry mechanisms"
    }
  ],
  "edge_cases": [
    {
      "case": "User uploads image larger than 5MB",
      "impact": "Upload fails without clear error message",
      "test_idea": "Test with 6MB file and verify error handling"
    }
  ],
  "risks": [
    {
      "risk": "No validation for malicious file uploads",
      "severity": "high",
      "mitigation": "Add server-side file type validation and scanning"
    }
  ]
}
```

## Features

- **Structured Output**: All reviews follow a consistent schema validated with Zod
- **Resilient Parsing**: Automatic retry with repair prompt if JSON parsing fails
- **Export Options**: Copy full JSON or formatted Jira checklist
- **Responsive Design**: Clean, modern UI that works on all devices
- **Type Safety**: Full TypeScript support with strict type checking

## Project Structure

```
├── app/
│   ├── api/
│   │   └── review/
│   │       └── route.ts          # API endpoint for reviews
│   ├── globals.css                # Global styles
│   ├── layout.tsx                 # Root layout
│   └── page.tsx                   # Main page component
├── components/
│   ├── ResultCard.tsx             # Review results display
│   └── ScoreBar.tsx               # Score visualization
├── lib/
│   ├── formatters.ts              # Formatting utilities
│   ├── openai.ts                  # OpenAI client and prompts
│   └── schema.ts                  # Zod schemas and types
├── package.json
├── tsconfig.json
├── tailwind.config.ts
└── README.md
```

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint

## Disclaimer About AI Limitations

This tool uses AI to analyze product specifications. While it can identify many common issues and gaps, it has limitations:

- **No Domain Knowledge**: The AI doesn't know your specific product context, business rules, or technical constraints beyond what you provide
- **Potential Hallucinations**: The AI may occasionally suggest issues that aren't relevant or miss context-specific problems
- **Not a Replacement**: This tool is meant to assist reviewers, not replace human judgment. Always have domain experts review critical specifications
- **Model Limitations**: The quality of analysis depends on the underlying AI model and may vary
- **No Guarantees**: The tool provides suggestions and insights, but final decisions about product readiness should be made by your team

Use this tool as a starting point for review, not as the final authority on product readiness.

## License

MIT

