"use client";

import { useState } from "react";
import type { OGData } from "@/types/og";

interface Props {
  og: OGData;
}

interface TagRow {
  tag: string;
  value: string;
}

function buildTagRows(og: OGData): TagRow[] {
  const rows: TagRow[] = [];

  const add = (tag: string, value: string | null) => {
    if (value) rows.push({ tag, value });
  };

  // OG tags
  add("og:title", og.title);
  add("og:description", og.description);
  add("og:image", og.image);
  add("og:image:width", og.imageWidth);
  add("og:image:height", og.imageHeight);
  add("og:url", og.url);
  add("og:site_name", og.siteName);
  add("og:type", og.type);

  // Twitter tags
  add("twitter:card", og.twitterCard);
  add("twitter:title", og.twitterTitle);
  add("twitter:description", og.twitterDescription);
  add("twitter:image", og.twitterImage);
  add("twitter:site", og.twitterSite);

  // Fallbacks
  add("<title>", og.htmlTitle);
  add("meta description", og.metaDescription);
  add("favicon", og.favicon);

  return rows;
}

function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard not available
    }
  }

  return (
    <button
      onClick={handleCopy}
      className="text-xs text-gray-400 hover:text-gray-700 transition-colors shrink-0 px-2 py-0.5 rounded hover:bg-gray-100"
    >
      {copied ? "Copied!" : "Copy"}
    </button>
  );
}

export default function RawTags({ og }: Props) {
  const [open, setOpen] = useState(false);
  const rows = buildTagRows(og);
  const missingTags = [
    !og.title && "og:title",
    !og.description && "og:description",
    !og.image && "og:image",
    !og.twitterCard && "twitter:card",
    !og.twitterTitle && "twitter:title",
    !og.url && "og:url",
    !og.siteName && "og:site_name",
  ].filter(Boolean) as string[];

  return (
    <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden">
      {/* Header — clickable to toggle */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition-colors text-left"
      >
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold text-gray-900">Raw tags</span>
          <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">
            {rows.length} found
          </span>
          {missingTags.length > 0 && (
            <span className="text-xs bg-red-50 text-red-500 px-2 py-0.5 rounded-full">
              {missingTags.length} missing
            </span>
          )}
        </div>

        {/* chevron */}
        <svg
          className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      {/* Body */}
      {open && (
        <div className="border-t border-gray-100">
          {/* Found tags */}
          <div className="px-6 py-4 flex flex-col gap-1">
            {rows.map((row) => (
              <div
                key={row.tag}
                className="flex items-start gap-3 py-2 border-b border-gray-50 last:border-0 group"
              >
                {/* tag name */}
                <span className="text-xs font-mono text-purple-600 bg-purple-50 px-2 py-0.5 rounded shrink-0 mt-0.5">
                  {row.tag}
                </span>

                {/* value */}
                <span className="text-xs text-gray-600 flex-1 break-all leading-relaxed">
                  {row.value}
                </span>

                {/* copy button — visible on hover */}
                <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                  <CopyButton value={row.value} />
                </div>
              </div>
            ))}
          </div>

          {/* Missing tags section */}
          {missingTags.length > 0 && (
            <div className="px-6 py-4 bg-red-50 border-t border-red-100">
              <p className="text-xs font-medium text-red-600 mb-2">
                Missing tags
              </p>
              <div className="flex flex-wrap gap-2">
                {missingTags.map((tag) => (
                  <span
                    key={tag}
                    className="text-xs font-mono bg-white text-red-500 border border-red-200 px-2 py-0.5 rounded"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
