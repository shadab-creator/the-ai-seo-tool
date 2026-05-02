import type { ScrapeResult } from "./scrape-types";

const defaultBase =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3333/api";

function formatNestError(payload: unknown, status: number): string {
  if (
    typeof payload === "object" &&
    payload !== null &&
    "message" in payload
  ) {
    const raw = (payload as { message: unknown }).message;
    if (typeof raw === "string") return raw;
    if (Array.isArray(raw)) return raw.join("; ");
  }
  return `Request failed (${status})`;
}

/** POST `/scraping` — returns structured scraper payload or throws. */
export async function scrapeUrl(inputUrl: string): Promise<ScrapeResult> {
  const res = await fetch(`${defaultBase}/scraping`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url: inputUrl }),
  });

  const payload: unknown = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(formatNestError(payload, res.status));
  }

  return payload as ScrapeResult;
}
