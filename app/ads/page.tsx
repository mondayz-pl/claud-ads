"use client";

import { useState } from "react";
import { DEMO_RESULT } from "./demo-result";

interface AuditSection {
  title: string;
  score: number;
  findings: string[];
  recommendations: string[];
}

interface AuditResult {
  url: string;
  companyName: string;
  overallScore: number;
  summary: string;
  sections: AuditSection[];
  pricing: {
    found: boolean;
    details: string;
    competitiveness: string;
  };
  strengths: string[];
  weaknesses: string[];
  topRecommendations: string[];
}

export default function AdsAuditPage() {
  const [url, setUrl] = useState("https://sadlowskimarketing.pl");
  const [loading, setLoading] = useState(false);
  // Pre-load the demo result for sadlowskimarketing.pl
  const [result, setResult] = useState<AuditResult | null>(DEMO_RESULT);
  const [error, setError] = useState<string | null>(null);
  const [streamText, setStreamText] = useState("");

  async function handleAudit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    setError(null);
    setStreamText("");

    try {
      const response = await fetch("/api/ads-audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Błąd analizy");
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let fullText = "";

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });
          fullText += chunk;
          setStreamText(fullText);
        }
      }

      // Extract and parse the final JSON from stream
      const trimmed = fullText.trim();
      const jsonStart = trimmed.indexOf("{");
      if (jsonStart !== -1) {
        const parsed = JSON.parse(trimmed.slice(jsonStart));
        setResult(parsed);
        setStreamText("");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Nieznany błąd");
    } finally {
      setLoading(false);
    }
  }

  function scoreColor(score: number) {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  }

  function scoreBg(score: number) {
    if (score >= 80) return "bg-green-100 border-green-300";
    if (score >= 60) return "bg-yellow-100 border-yellow-300";
    return "bg-red-100 border-red-300";
  }

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Audyt strony z ofertą reklam
          </h1>
          <p className="text-gray-600">
            Analizuj stronę agencji lub freelancera oferującego usługi Google
            Ads / Meta Ads — ocena oferty, cennika, UX i pozycjonowania.
            Wymaga klucza{" "}
            <code className="bg-gray-100 px-1 rounded">ANTHROPIC_API_KEY</code>
            .
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleAudit} className="mb-8">
          <div className="flex gap-3">
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.pl"
              required
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
            >
              {loading ? "Analizuję..." : "Analizuj stronę"}
            </button>
          </div>
        </form>

        {/* Streaming progress */}
        {loading && streamText && (
          <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
              <span className="text-sm font-medium text-gray-600">
                Claude analizuje...
              </span>
            </div>
            <pre className="text-xs text-gray-500 whitespace-pre-wrap max-h-40 overflow-y-auto">
              {streamText}
            </pre>
          </div>
        )}

        {loading && !streamText && (
          <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
            <div className="inline-block w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4" />
            <p className="text-gray-600">Pobieram i analizuję stronę...</p>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6 text-red-700">
            {error}
          </div>
        )}

        {/* Demo badge */}
        {result?.url === "https://sadlowskimarketing.pl" && !loading && (
          <div className="bg-blue-50 border border-blue-200 rounded-xl px-4 py-2 mb-4 text-blue-700 text-sm">
            Demo — analiza sadlowskimarketing.pl wygenerowana przez Claude Opus
            na podstawie rzeczywistej treści strony.
          </div>
        )}

        {/* Results */}
        {result && (
          <div className="space-y-6">
            {/* Overall score */}
            <div
              className={`rounded-xl border-2 p-6 ${scoreBg(result.overallScore)}`}
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h2 className="text-xl font-bold">{result.companyName}</h2>
                  <a
                    href={result.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-blue-600 hover:underline"
                  >
                    {result.url}
                  </a>
                </div>
                <div className="text-right">
                  <div
                    className={`text-4xl font-bold ${scoreColor(result.overallScore)}`}
                  >
                    {result.overallScore}/100
                  </div>
                  <div className="text-sm text-gray-600">Ogólna ocena</div>
                </div>
              </div>
              <p className="text-gray-700">{result.summary}</p>
            </div>

            {/* Pricing */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h3 className="font-semibold text-lg mb-3">Cennik</h3>
              {result.pricing.found ? (
                <div className="space-y-2">
                  <p className="text-gray-700">{result.pricing.details}</p>
                  <p className="text-sm text-gray-600 italic">
                    {result.pricing.competitiveness}
                  </p>
                </div>
              ) : (
                <p className="text-gray-500 italic">Brak widocznego cennika</p>
              )}
            </div>

            {/* Sections grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {result.sections.map((section) => (
                <div
                  key={section.title}
                  className="bg-white rounded-xl border border-gray-200 p-5"
                >
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold">{section.title}</h3>
                    <span
                      className={`text-lg font-bold ${scoreColor(section.score)}`}
                    >
                      {section.score}/100
                    </span>
                  </div>
                  {section.findings.length > 0 && (
                    <div className="mb-3">
                      <p className="text-xs font-medium text-gray-500 uppercase mb-1">
                        Obserwacje
                      </p>
                      <ul className="space-y-1">
                        {section.findings.map((f, i) => (
                          <li
                            key={i}
                            className="text-sm text-gray-700 flex gap-2"
                          >
                            <span className="text-gray-400 shrink-0">•</span>
                            {f}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {section.recommendations.length > 0 && (
                    <div>
                      <p className="text-xs font-medium text-blue-500 uppercase mb-1">
                        Rekomendacje
                      </p>
                      <ul className="space-y-1">
                        {section.recommendations.map((r, i) => (
                          <li
                            key={i}
                            className="text-sm text-blue-700 flex gap-2"
                          >
                            <span className="text-blue-400 shrink-0">→</span>
                            {r}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Strengths & Weaknesses */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-green-50 border border-green-200 rounded-xl p-5">
                <h3 className="font-semibold text-green-800 mb-3">
                  Mocne strony
                </h3>
                <ul className="space-y-2">
                  {result.strengths.map((s, i) => (
                    <li key={i} className="text-sm text-green-700 flex gap-2">
                      <span className="shrink-0">✓</span>
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="bg-red-50 border border-red-200 rounded-xl p-5">
                <h3 className="font-semibold text-red-800 mb-3">
                  Słabe strony
                </h3>
                <ul className="space-y-2">
                  {result.weaknesses.map((w, i) => (
                    <li key={i} className="text-sm text-red-700 flex gap-2">
                      <span className="shrink-0">✗</span>
                      {w}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Top recommendations */}
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-5">
              <h3 className="font-semibold text-blue-800 mb-3">
                Kluczowe rekomendacje
              </h3>
              <ol className="space-y-2">
                {result.topRecommendations.map((r, i) => (
                  <li key={i} className="text-sm text-blue-700 flex gap-3">
                    <span className="font-bold shrink-0">{i + 1}.</span>
                    {r}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
