export interface FetchResult {
  html: string;
  finalUrl: string;
  responseTime: number;
}

export async function fetchHTML(url: string): Promise<FetchResult> {
  const start = Date.now();

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent": "Twitterbot/1.0",
        Accept:
          "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.5",
      },
      redirect: "follow",
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    // only read first 500kb - we only need the <head>
    const reader = response.body?.getReader();
    const chunks: Uint8Array[] = [];
    let totalSize = 0;
    const MAX_SIZE = 500_000;

    if (reader) {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          chunks.push(value);
          totalSize += value.length;
          // stop reading once we have enough to find </head>
          if (totalSize >= MAX_SIZE) {
            reader.cancel();
            break;
          }
        }
      }
    }

    const combined = new Uint8Array(totalSize);
    let offset = 0;
    for (const chunk of chunks) {
      combined.set(chunk, offset);
      offset += chunk.length;
    }

    const html = new TextDecoder().decode(combined);
    const responseTime = Date.now() - start;

    return {
      html,
      finalUrl: response.url, // native fetch gives final URL after redirects
      responseTime,
    };
  } finally {
    clearTimeout(timeout);
  }
}
