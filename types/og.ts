export interface OGData {
  // Core OG tags
  title: string | null;
  description: string | null;
  image: string | null;
  imageWidth: string | null;
  imageHeight: string | null;
  url: string | null;
  siteName: string | null;
  type: string | null;

  // Twitter
  twitterCard: string | null;
  twitterTitle: string | null;
  twitterDescription: string | null;
  twitterImage: string | null;
  twitterSite: string | null;

  // Fallbacks (extracted from plain HTML if OG missing)
  htmlTitle: string | null;
  metaDescription: string | null;
  favicon: string | null;

  // Meta
  fetchedUrl: string; // the final URL after redirects
  responseTime: number; // ms it took to fetch
}

export interface ScoreCheck {
  id: string;
  label: string;
  passed: boolean;
  points: number;
  maxPoints: number;
  message: string; // pass or fail message
}

export interface ScoreResult {
  total: number;
  maxTotal: number;
  grade: "A" | "B" | "C" | "D";
  checks: ScoreCheck[];
}

export interface PreviewResult {
  ogData: OGData;
  score: ScoreResult;
  resolvedImageUrl: string | null; // absolute URL (og:image can be relative)
  domain: string; // e.g. "vercel.com"
  inputUrl: string; // original URL user typed
}

export interface APIResponse {
  success: true;
  data: PreviewResult;
}

export interface APIError {
  success: false;
  error: string;
  code:
    | "INVALID_URL"
    | "FETCH_FAILED"
    | "TIMEOUT"
    | "RATE_LIMITED"
    | "PARSE_ERROR";
}

export type APIResult = APIResponse | APIError;
