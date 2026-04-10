"use client";

import { useState } from "react";
import type { APIResult, PreviewResult } from "@/types/og";
import ScoreCard from "@/components/ScoreCard";
import {
  TwitterCard,
  LinkedInCard,
  WhatsAppCard,
  FacebookCard,
} from "@/components/cards";
import RawTags from "@/components/RawTags";

function normalizeUrl(input: string): string {
  const trimmed = input.trim();
  if (!trimmed.startsWith("http://") && !trimmed.startsWith("https://")) {
    return `https://${trimmed}`;
  }
  return trimmed;
}

function validateUrl(input: string): string | null {
  if (!input.trim()) {
    return "Please enter a URL.";
  }

  const normalized = normalizeUrl(input);

  // must be parseable
  let parsed: URL;
  try {
    parsed = new URL(normalized);
  } catch {
    return "That doesn't look like a valid URL.";
  }

  // must be http or https
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return "URL must start with http or https.";
  }

  // hostname must have at least one dot (e.g. github.com)
  const hostname = parsed.hostname;
  if (!hostname.includes(".")) {
    return "URL must include a valid domain like .com, .in, .io etc.";
  }

  // no dot at start or end of hostname
  if (hostname.startsWith(".") || hostname.endsWith(".")) {
    return "That domain doesn't look valid.";
  }

  // each part of the domain must be non-empty
  const parts = hostname.split(".");
  for (const part of parts) {
    if (part.trim() === "") {
      return "That domain doesn't look valid.";
    }
  }

  // TLD (last part) must be at least 2 chars — .io, .in, .com etc
  const tld = parts[parts.length - 1];
  if (tld.length < 2) {
    return "URL must have a valid domain extension like .com, .in, .io etc.";
  }

  return null; // null means valid
}

export default function Home() {
  const [url, setUrl] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PreviewResult | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setUrl(e.target.value);
    // clear validation error as user types
    if (validationError) setValidationError(null);
  }

  async function handleCheck() {
    // frontend validation first — never hits backend if invalid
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

  const inputBorderClass = validationError
    ? "border-red-300 focus:border-red-400 focus:ring-red-100"
    : "border-gray-200 focus:border-gray-400 focus:ring-gray-100";

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-black rounded-md flex items-center justify-center">
              <span className="text-white text-xs font-bold">OG</span>
            </div>
            <span className="font-semibold text-gray-900 text-sm">
              OG Checker
            </span>
          </div>
          <span className="text-xs text-gray-400">
            Free · No login required
          </span>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-4xl mx-auto px-6 pt-16 pb-10 text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4 tracking-tight">
          See how your link looks
          <br />
          when shared
        </h1>
        <p className="text-gray-500 text-lg mb-10 max-w-xl mx-auto">
          Preview your URL on Twitter, LinkedIn, WhatsApp and more. Get a score
          and exact fixes for your Open Graph tags.
        </p>

        {/* Input row */}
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
            {/* inline validation error */}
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

        {/* Example URLs */}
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
        <div className="max-w-4xl mx-auto px-6">
          <div className="bg-white border border-gray-100 rounded-2xl p-12 text-center">
            <div className="w-8 h-8 border-2 border-gray-200 border-t-gray-900 rounded-full animate-spin mx-auto mb-4" />
            <p className="text-sm text-gray-500">
              Fetching and analysing tags...
            </p>
          </div>
        </div>
      )}

      {/* API error */}
      {apiError && !loading && (
        <div className="max-w-4xl mx-auto px-6">
          <div className="bg-red-50 border border-red-100 rounded-2xl p-6 text-center">
            <p className="text-sm font-medium text-red-700 mb-1">
              Could not check that URL
            </p>
            <p className="text-sm text-red-500">{apiError}</p>
          </div>
        </div>
      )}
      {/* Results */}
      {result && !loading && (
        <div className="max-w-4xl mx-auto px-6 pb-16">
          {/* domain + response time */}
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm font-medium text-gray-700">
              Results for{" "}
              <span className="text-gray-900 font-semibold">
                {result.domain}
              </span>
            </p>
            <span className="text-xs text-gray-400">
              Fetched in {result.ogData.responseTime}ms
            </span>
          </div>

          <div className="flex flex-col gap-6">
            {/* Score */}
            <ScoreCard score={result.score} />

            {/* Platform previews */}
            <div>
              <h2 className="text-sm font-semibold text-gray-700 mb-4">
                Platform previews
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mx-auto">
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
            <RawTags og={result.ogData} />
          </div>
        </div>
      )}
    </main>
  );
}
