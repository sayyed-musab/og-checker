import * as cheerio from "cheerio";
import type { OGData } from "@/types/og";

export function parseOGData(html: string, finalUrl: string): OGData {
  const $ = cheerio.load(html);

  const meta = (property: string): string | null => {
    return (
      $(`meta[property="${property}"]`).attr("content") ||
      $(`meta[name="${property}"]`).attr("content") ||
      null
    );
  };

  const resolveUrl = (url: string | null): string | null => {
    if (!url) return null;
    if (url.startsWith("http://") || url.startsWith("https://")) return url;
    try {
      return new URL(url, finalUrl).toString();
    } catch {
      return url;
    }
  };

  const htmlTitle = $("title").first().text().trim() || null;

  const favicon =
    resolveUrl(
      $('link[rel="icon"]').attr("href") ||
        $('link[rel="shortcut icon"]').attr("href") ||
        $('link[rel="apple-touch-icon"]').attr("href") ||
        null,
    ) ?? resolveUrl("/favicon.ico");

  return {
    title: meta("og:title"),
    description: meta("og:description"),
    image: resolveUrl(meta("og:image")),
    imageWidth: meta("og:image:width"),
    imageHeight: meta("og:image:height"),
    url: meta("og:url"),
    siteName: meta("og:site_name"),
    type: meta("og:type"),

    twitterCard: meta("twitter:card"),
    twitterTitle: meta("twitter:title"),
    twitterDescription: meta("twitter:description"),
    twitterImage: resolveUrl(meta("twitter:image")),
    twitterSite: meta("twitter:site"),

    htmlTitle,
    metaDescription: meta("description"),
    favicon,

    fetchedUrl: finalUrl,
    responseTime: 0,
  };
}
