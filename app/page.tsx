"use client";

import { useState, useEffect, useRef } from "react";
import type { APIResult, PreviewResult } from "@/types/og";
import Link from "next/link";
import ScoreCard from "@/components/ScoreCard";
import {
  TwitterCard,
  LinkedInCard,
  WhatsAppCard,
  FacebookCard,
} from "@/components/cards";
import RawTags from "@/components/RawTags";

function validateUrl(input: string): string | null {
  if (!input.trim()) return "Please enter a URL.";

  const normalized = normalizeUrl(input);

  let parsed: URL;
  try {
    parsed = new URL(normalized);
  } catch {
    return "That doesn't look like a valid URL.";
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return "URL must start with http or https.";
  }

  const hostname = parsed.hostname;
  if (!hostname.includes(".")) {
    return "URL must include a valid domain like .com, .in, .io etc.";
  }

  if (hostname.startsWith(".") || hostname.endsWith(".")) {
    return "That domain doesn't look valid.";
  }

  const parts = hostname.split(".");
  for (const part of parts) {
    if (part.trim() === "") return "That domain doesn't look valid.";
  }

  const tld = parts[parts.length - 1];
  if (tld.length < 2) {
    return "URL must have a valid domain extension like .com, .in, .io etc.";
  }

  return null;
}

function normalizeUrl(input: string): string {
  const trimmed = input.trim();
  if (!trimmed.startsWith("http://") && !trimmed.startsWith("https://")) {
    return `https://${trimmed}`;
  }
  return trimmed;
}

export default function Home() {
  const [url, setUrl] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PreviewResult | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  // scroll to results when they load
  useEffect(() => {
    if (result && resultsRef.current) {
      resultsRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [result]);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setUrl(e.target.value);
    if (validationError) setValidationError(null);
  }

  async function handleCheck() {
    const error = validateUrl(url);
    if (error) {
      setValidationError(error);
      return;
    }

    const normalized = normalizeUrl(url);

    setLoading(true);
    setResult(null);
    setApiError(null);
    setValidationError(null);

    try {
      const res = await fetch(
        `/api/check?url=${encodeURIComponent(normalized)}`,
      );
      const data: APIResult = await res.json();

      if (data.success) {
        setResult(data.data);
      } else {
        setApiError(data.error);
      }
    } catch {
      setApiError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") handleCheck();
  }

  function handleExample(example: string) {
    setUrl(example);
    setValidationError(null);
    setApiError(null);
    setResult(null);
  }

  function handleReset() {
    setUrl("");
    setResult(null);
    setApiError(null);
    setValidationError(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const inputBorderClass = validationError
    ? "border-red-300 focus:border-red-400 focus:ring-red-100"
    : "border-gray-200 focus:border-gray-400 focus:ring-gray-100";

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-1">
            <div className="w-7 h-7 bg-black rounded-md flex items-center justify-center">
              <span className="text-white text-xs font-bold">OG</span>
            </div>
            <span className="font-semibold text-gray-900 text-sm">Checker</span>
          </div>
          <div className="flex items-center gap-4">
            {result && (
              <button
                onClick={handleReset}
                className="text-xs text-gray-500 hover:text-gray-900 transition-colors"
              >
                ← Check another
              </button>
            )}
            <span className="text-xs text-gray-400">
              Free · No login required
            </span>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-4xl mx-auto w-full px-6 pt-16 pb-10 text-center">
        <div className="inline-flex items-center gap-2 bg-white border border-gray-200 rounded-full px-3 py-1 mb-6">
          <div className="w-1.5 h-1.5 bg-green-500 rounded-full" />
          <span className="text-xs text-gray-500">
            Free · No login · No limits
          </span>
        </div>

        <h1 className="text-4xl font-bold text-gray-900 mb-4 tracking-tight">
          See how your link looks
          <br />
          when shared
        </h1>
        <p className="text-gray-500 text-lg mb-10 max-w-xl mx-auto">
          Preview your URL on X (Twitter), LinkedIn, WhatsApp and more. Get a
          score and exact fixes for your Open Graph tags.
        </p>

        {/* Input */}
        <div className="flex gap-2 max-w-2xl mx-auto">
          <div className="flex-1 flex flex-col">
            <input
              type="text"
              value={url}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              placeholder="https://yourwebsite.com"
              disabled={loading}
              className={`w-full px-4 py-3 rounded-xl border bg-white text-sm text-gray-900 placeholder-gray-400 outline-none focus:ring-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all ${inputBorderClass}`}
            />
            {validationError && (
              <p className="text-xs text-red-500 mt-1.5 text-left px-1">
                {validationError}
              </p>
            )}
          </div>
          <button
            onClick={handleCheck}
            disabled={loading}
            className="px-6 py-3 h-11.5 bg-black text-white text-sm font-medium rounded-xl hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed transition-all self-start"
          >
            {loading ? "Checking..." : "Check"}
          </button>
        </div>

        {/* Examples */}
        <div className="flex items-center justify-center gap-2 mt-4 flex-wrap">
          <span className="text-xs text-gray-400">Try:</span>
          {[
            "https://github.com",
            "https://vercel.com",
            "https://stripe.com",
          ].map((example) => (
            <button
              key={example}
              onClick={() => handleExample(example)}
              className="text-xs text-gray-500 hover:text-gray-900 underline underline-offset-2 transition-colors"
            >
              {example.replace("https://", "")}
            </button>
          ))}
        </div>
      </section>

      {/* Loading */}
      {loading && (
        <div className="max-w-4xl mx-auto w-full px-6">
          <div className="bg-white border border-gray-100 rounded-2xl p-12 text-center">
            <div className="w-8 h-8 border-2 border-gray-200 border-t-gray-900 rounded-full animate-spin mx-auto mb-4" />
            <p className="text-sm text-gray-500">
              Fetching and analysing tags...
            </p>
            <p className="text-xs text-gray-300 mt-1">
              This usually takes 1-3 seconds
            </p>
          </div>
        </div>
      )}

      {/* API Error */}
      {apiError && !loading && (
        <div className="max-w-4xl mx-auto w-full px-6">
          <div className="bg-red-50 border border-red-100 rounded-2xl p-6">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center shrink-0">
                <svg
                  className="w-4 h-4 text-red-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </div>
              <div>
                <p className="text-sm font-medium text-red-700">
                  Could not check that URL
                </p>
                <p className="text-sm text-red-500 mt-0.5">{apiError}</p>
                <button
                  onClick={handleReset}
                  className="text-xs text-red-400 hover:text-red-600 mt-2 underline underline-offset-2 transition-colors"
                >
                  Try a different URL
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Results */}
      {result && !loading && (
        <div
          ref={resultsRef}
          className="max-w-4xl mx-auto w-full px-6 pb-16 scroll-mt-20"
        >
          {/* Result header */}
          <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full" />
              <p className="text-sm font-medium text-gray-700">
                Results for{" "}
                <span className="text-gray-900 font-semibold">
                  {result.domain}
                </span>
                <span className="text-gray-400 ml-2 text-xs font-normal">
                  · {result.ogData.responseTime}ms
                </span>
              </p>
            </div>
            <button
              onClick={handleReset}
              className="text-xs text-gray-400 hover:text-gray-700 border border-gray-200 hover:border-gray-300 px-3 py-1.5 rounded-lg transition-all"
            >
              ← Check another URL
            </button>
          </div>

          <div className="flex flex-col gap-6">
            {/* Score */}
            <ScoreCard score={result.score} />

            {/* Platform previews */}
            <div>
              <h2 className="text-sm font-semibold text-gray-700 mb-4">
                Platform previews
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <TwitterCard
                  og={result.ogData}
                  domain={result.domain}
                  resolvedImageUrl={result.resolvedImageUrl}
                />
                <LinkedInCard
                  og={result.ogData}
                  domain={result.domain}
                  resolvedImageUrl={result.resolvedImageUrl}
                />
                <WhatsAppCard
                  og={result.ogData}
                  domain={result.domain}
                  resolvedImageUrl={result.resolvedImageUrl}
                />
                <FacebookCard
                  og={result.ogData}
                  domain={result.domain}
                  resolvedImageUrl={result.resolvedImageUrl}
                />
              </div>
            </div>

            {/* Raw tags */}
            <RawTags og={result.ogData} />
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="mt-auto border-t border-gray-200 bg-white">
        <div className="max-w-4xl mx-auto px-6 py-6 flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-1">
            <div className="w-5 h-5 bg-black rounded flex items-center justify-center">
              <span className="text-white text-[9px] font-bold">OG</span>
            </div>
            <span className="text-xs text-gray-500">
              Checker - Free Open Graph previewer
            </span>
          </div>
          <button>
            <Link
              href="https://github.com/sayyed-musab/og-checker"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-900 border border-gray-200 hover:border-gray-300 px-3 py-1.5 rounded-lg transition-all"
            >
              <svg
                className="w-3.5 h-3.5"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
              </svg>
              Contribute on GitHub
            </Link>
          </button>
        </div>
      </footer>
    </div>
  );
}
