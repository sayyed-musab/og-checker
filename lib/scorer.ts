import type { OGData, ScoreCheck, ScoreResult } from "@/types/og";

export function scoreOGData(og: OGData): ScoreResult {
  const checks: ScoreCheck[] = [];

  // helper to add a check
  const check = (
    id: string,
    label: string,
    passed: boolean,
    points: number,
    maxPoints: number,
    passMessage: string,
    failMessage: string,
  ) => {
    checks.push({
      id,
      label,
      passed,
      points: passed ? points : 0,
      maxPoints,
      message: passed ? passMessage : failMessage,
    });
  };

  // 1. og:title exists — 15 pts
  const title = og.title || og.htmlTitle;
  check(
    "title_exists",
    "Title tag",
    !!og.title,
    15,
    15,
    "og:title is present",
    og.htmlTitle
      ? `og:title is missing — falling back to <title> tag "${og.htmlTitle}"`
      : "og:title is missing and no <title> tag found either",
  );

  // 2. og:title length — 10 pts
  if (title) {
    const len = title.length;
    const goodLength = len >= 40 && len <= 95;
    check(
      "title_length",
      "Title length",
      goodLength,
      10,
      10,
      `Title is ${len} chars — good length`,
      len < 40
        ? `Title is too short (${len} chars) — aim for 40–95 chars`
        : `Title is too long (${len} chars) — will be truncated after ~95 chars`,
    );
  } else {
    check(
      "title_length",
      "Title length",
      false,
      0,
      10,
      "",
      "No title to evaluate",
    );
  }

  // 3. og:description exists — 15 pts
  const description = og.description || og.metaDescription;
  check(
    "description_exists",
    "Description tag",
    !!og.description,
    15,
    15,
    "og:description is present",
    og.metaDescription
      ? `og:description missing — falling back to meta description`
      : "og:description is missing and no meta description found",
  );

  // 4. og:description length — 10 pts
  if (description) {
    const len = description.length;
    const goodLength = len >= 60 && len <= 200;
    check(
      "description_length",
      "Description length",
      goodLength,
      10,
      10,
      `Description is ${len} chars — good length`,
      len < 60
        ? `Description too short (${len} chars) — aim for 60–200 chars`
        : `Description too long (${len} chars) — will be cut off after ~200 chars`,
    );
  } else {
    check(
      "description_length",
      "Description length",
      false,
      0,
      10,
      "",
      "No description to evaluate",
    );
  }

  // 5. og:image exists — 20 pts
  check(
    "image_exists",
    "OG image",
    !!og.image,
    20,
    20,
    "og:image is present",
    "og:image is missing — platforms will show a blank grey card when shared",
  );

  // 6. og:image aspect ratio — 10 pts
  if (og.image && og.imageWidth && og.imageHeight) {
    const w = parseInt(og.imageWidth);
    const h = parseInt(og.imageHeight);
    const ratio = w / h;
    const goodRatio = ratio >= 1.7 && ratio <= 2.1;
    check(
      "image_ratio",
      "Image aspect ratio",
      goodRatio,
      10,
      10,
      `Image ratio is ${ratio.toFixed(2)}:1 — looks good`,
      `Image ratio is ${ratio.toFixed(2)}:1 — recommended is 1.91:1 (1200×630px)`,
    );
  } else {
    check(
      "image_ratio",
      "Image aspect ratio",
      false,
      0,
      10,
      "",
      og.image
        ? "og:image:width and og:image:height not specified — add them so platforms know the dimensions"
        : "No image to evaluate",
    );
  }

  // 7. twitter:card exists — 10 pts
  check(
    "twitter_card",
    "Twitter card type",
    !!og.twitterCard,
    10,
    10,
    `twitter:card is "${og.twitterCard}"`,
    'twitter:card is missing — add <meta name="twitter:card" content="summary_large_image">',
  );

  // 8. og:url exists — 5 pts
  check(
    "og_url",
    "Canonical URL",
    !!og.url,
    5,
    5,
    "og:url is set",
    "og:url is missing — add it to tell platforms the canonical URL of this page",
  );

  // 9. og:site_name exists — 5 pts
  check(
    "site_name",
    "Site name",
    !!og.siteName,
    5,
    5,
    `Site name is "${og.siteName}"`,
    "og:site_name is missing — adds your brand name to the preview card",
  );

  // calculate total
  const total = checks.reduce((sum, c) => sum + c.points, 0);
  const maxTotal = checks.reduce((sum, c) => sum + c.maxPoints, 0);

  // grade
  const percentage = (total / maxTotal) * 100;
  const grade =
    percentage >= 85
      ? "A"
      : percentage >= 65
        ? "B"
        : percentage >= 40
          ? "C"
          : "D";

  return { total, maxTotal, grade, checks };
}
