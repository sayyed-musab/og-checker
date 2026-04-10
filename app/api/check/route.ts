import { NextRequest, NextResponse } from "next/server";
import { fetchHTML } from "@/lib/fetcher";
import { parseOGData } from "@/lib/parser";
import { scoreOGData } from "@/lib/scorer";
import type { APIResult, PreviewResult } from "@/types/og";

// simple in-memory rate limit - tracks IPs and request times
const rateLimitMap = new Map<string, number[]>();
const RATE_LIMIT = 20; // max requests
const RATE_WINDOW = 60_000; // per 60 seconds

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = rateLimitMap.get(ip) ?? [];

  // keep only timestamps within the window
  const recent = timestamps.filter((t) => now - t < RATE_WINDOW);

  if (recent.length >= RATE_LIMIT) return true;

  recent.push(now);
  rateLimitMap.set(ip, recent);
  return false;
}

function extractDomain(url: string): string {
  try {
    return new URL(url).hostname.replace("www.", "");
  } catch {
    return url;
  }
}

function normalizeUrl(url: string): string {
  // add https:// if user forgot to type it
  if (!url.startsWith("http://") && !url.startsWith("https://")) {
    return `https://${url}`;
  }
  return url;
}

function isValidUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export async function GET(req: NextRequest): Promise<NextResponse<APIResult>> {
  // get IP for rate limiting
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";

  if (isRateLimited(ip)) {
    return NextResponse.json(
      {
        success: false,
        error: "Too many requests - please wait a minute and try again.",
        code: "RATE_LIMITED",
      },
      { status: 429 },
    );
  }

  // get and validate URL param
  const { searchParams } = new URL(req.url);
  const rawUrl = searchParams.get("url");

  if (!rawUrl || rawUrl.trim() === "") {
    return NextResponse.json(
      {
        success: false,
        error: "No URL provided.",
        code: "INVALID_URL",
      },
      { status: 400 },
    );
  }

  const url = normalizeUrl(rawUrl.trim());

  if (!isValidUrl(url)) {
    return NextResponse.json(
      {
        success: false,
        error: "Invalid URL - please enter a valid website address.",
        code: "INVALID_URL",
      },
      { status: 400 },
    );
  }

  // fetch, parse, score
  try {
    const { html, finalUrl, responseTime } = await fetchHTML(url);

    const ogData = parseOGData(html, finalUrl);
    ogData.responseTime = responseTime;

    const score = scoreOGData(ogData);

    const result: PreviewResult = {
      ogData,
      score,
      resolvedImageUrl: ogData.twitterImage ?? ogData.image ?? null,
      domain: extractDomain(finalUrl),
      inputUrl: url,
    };

    return NextResponse.json({ success: true, data: result });
  } catch (err: unknown) {
    // timeout
    if (err instanceof Error && err.name === "AbortError") {
      return NextResponse.json(
        {
          success: false,
          error: "Request timed out - the website took too long to respond.",
          code: "TIMEOUT",
        },
        { status: 504 },
      );
    }

    // everything else
    return NextResponse.json(
      {
        success: false,
        error:
          err instanceof Error
            ? `Could not fetch URL - ${err.message}`
            : "Something went wrong fetching that URL.",
        code: "FETCH_FAILED",
      },
      { status: 502 },
    );
  }
}
