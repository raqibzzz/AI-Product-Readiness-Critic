"use client";

import { useState } from "react";
import { ResultCard } from "@/components/ResultCard";
import type { Review } from "@/lib/schema";

type ArtifactType =
  | "PRD"
  | "Feature spec"
  | "User story"
  | "Release notes"
  | "Landing page copy";

type Persona = "QA Engineer" | "PM" | "UX Writer" | "Security & Privacy";

type Strictness = "Gentle" | "Normal" | "Brutal";

export default function Home() {
  const [text, setText] = useState("");
  const [artifactType, setArtifactType] = useState<ArtifactType>("PRD");
  const [persona, setPersona] = useState<Persona>("QA Engineer");
  const [strictness, setStrictness] = useState<Strictness>("Normal");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [review, setReview] = useState<Review | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setReview(null);

    try {
      const response = await fetch("/api/review", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text,
          artifactType,
          persona,
          strictness,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || errorData.error || "Failed to generate review");
      }

      const data = await response.json();
      setReview(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "An unexpected error occurred. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-100 mb-2">
            AI Product Readiness Critic
          </h1>
          <p className="text-gray-400">
            Get structured readiness reviews for your product specs
          </p>
        </div>

        <form onSubmit={handleSubmit} className="bg-gray-900 rounded-lg shadow-md p-6 mb-8 border border-gray-800">
          <div className="space-y-6">
            <div>
              <label
                htmlFor="text"
                className="block text-sm font-medium text-gray-300 mb-2"
              >
                Paste your PRD / Feature spec / User story / Release notes /
                Landing page copy
              </label>
              <textarea
                id="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={12}
                className="w-full px-4 py-2 bg-gray-800 text-gray-100 border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-y placeholder:text-gray-500"
                placeholder="Paste your content here..."
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="artifactType"
                  className="block text-sm font-medium text-gray-300 mb-2"
                >
                  Artifact Type
                </label>
                <select
                  id="artifactType"
                  value={artifactType}
                  onChange={(e) =>
                    setArtifactType(e.target.value as ArtifactType)
                  }
                  className="w-full px-4 py-2 bg-gray-800 text-gray-100 border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="PRD">PRD</option>
                  <option value="Feature spec">Feature spec</option>
                  <option value="User story">User story</option>
                  <option value="Release notes">Release notes</option>
                  <option value="Landing page copy">Landing page copy</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="persona"
                  className="block text-sm font-medium text-gray-300 mb-2"
                >
                  Persona
                </label>
                <select
                  id="persona"
                  value={persona}
                  onChange={(e) => setPersona(e.target.value as Persona)}
                  className="w-full px-4 py-2 bg-gray-800 text-gray-100 border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="QA Engineer">QA Engineer</option>
                  <option value="PM">PM</option>
                  <option value="UX Writer">UX Writer</option>
                  <option value="Security & Privacy">Security & Privacy</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="strictness"
                  className="block text-sm font-medium text-gray-300 mb-2"
                >
                  Strictness
                </label>
                <select
                  id="strictness"
                  value={strictness}
                  onChange={(e) => setStrictness(e.target.value as Strictness)}
                  className="w-full px-4 py-2 bg-gray-800 text-gray-100 border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="Gentle">Gentle</option>
                  <option value="Normal">Normal</option>
                  <option value="Brutal">Brutal</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !text.trim()}
              className="w-full px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:bg-gray-700 disabled:text-gray-400 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? "Reviewing..." : "Review Readiness"}
            </button>
          </div>
        </form>

        {error && (
          <div className="bg-red-950 border border-red-800 rounded-lg p-4 mb-8">
            <h3 className="text-red-300 font-semibold mb-2">Error</h3>
            <p className="text-red-400 text-sm">{error}</p>
          </div>
        )}

        {loading && (
          <div className="bg-gray-900 rounded-lg shadow-md p-8 border border-gray-800 text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mb-4"></div>
            <p className="text-gray-400">Generating your readiness review...</p>
          </div>
        )}

        {review && <ResultCard review={review} />}
      </div>
    </div>
  );
}

