"use client";

import { useMemo, useState, type FormEvent } from "react";

import { scrapeUrl } from "@/lib/scrape-api";
import type {
  HeadingItem,
  LinkItem,
  ScrapeResult,
} from "@/lib/scrape-types";

function HeadingList({ items }: { items: HeadingItem[] }) {
  return (
    <ol className="list-decimal space-y-1 pl-5 text-sm text-zinc-700 dark:text-zinc-300">
      {items.map((h, idx) => (
        <li key={`${h.level}-${idx}`}>
          <span className="font-mono text-xs text-zinc-500 dark:text-zinc-500">
            h{h.level}
          </span>{" "}
          {h.text}
        </li>
      ))}
    </ol>
  );
}

function LinkTable({ items }: { items: LinkItem[] }) {
  return (
    <div className="max-h-64 overflow-auto rounded border border-zinc-200 dark:border-zinc-800">
      <table className="w-full text-left text-xs">
        <thead className="sticky top-0 bg-zinc-100 dark:bg-zinc-900">
          <tr>
            <th className="p-2 font-medium">Text</th>
            <th className="p-2 font-medium">URL</th>
          </tr>
        </thead>
        <tbody>
          {items.map((l, i) => (
            <tr
              key={`${l.href}-${i}`}
              className="border-t border-zinc-200 dark:border-zinc-800"
            >
              <td className="p-2 align-top text-zinc-800 dark:text-zinc-200">
                {l.text || "—"}
              </td>
              <td className="break-all p-2 align-top text-sky-700 dark:text-sky-400">
                <a href={l.href} className="underline" target="_blank" rel="noreferrer">
                  {l.href}
                </a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function JsonPanel({ data }: { data: ScrapeResult | null }) {
  const text = useMemo(() => {
    if (!data) return "";
    /* Omit huge duplicate `plaintext` blob from JSON view */
    const { plaintext: _p, ...structured } = data;
    void _p;
    return JSON.stringify(structured, null, 2);
  }, [data]);
  return (
    <pre className="max-h-80 overflow-auto rounded-lg border border-zinc-200 bg-zinc-50 p-4 text-xs leading-relaxed text-zinc-800 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200">
      {data ? text : "// Run a scrape to see JSON here"}
    </pre>
  );
}

export function ScrapePanel() {
  const [urlInput, setUrlInput] = useState("https://example.com");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<ScrapeResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const result = await scrapeUrl(urlInput.trim());
      setData(result);
    } catch (e) {
      setData(null);
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex w-full max-w-3xl flex-col gap-10">
      <form onSubmit={onSubmit} className="flex flex-col gap-4 sm:flex-row sm:items-end">
        <label className="flex flex-1 flex-col gap-2 text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Page URL
          <input
            type="url"
            value={urlInput}
            required
            onChange={(event) => setUrlInput(event.target.value)}
            placeholder="https://…"
            className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-base font-normal text-zinc-900 outline-none ring-sky-500 focus:ring-2 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          />
        </label>
        <button
          type="submit"
          disabled={loading}
          className="h-11 shrink-0 rounded-lg bg-zinc-900 px-6 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
        >
          {loading ? "Scraping…" : "Scrape"}
        </button>
      </form>

      {error ? (
        <p
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200"
          role="alert"
        >
          {error}
        </p>
      ) : null}

      {data ? (
        <section className="space-y-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              {data.title || "(no title)"}
            </h2>
            <div className="flex flex-wrap gap-2 text-xs text-zinc-500 dark:text-zinc-400">
              {data.cached ? (
                <span className="rounded bg-amber-100 px-2 py-0.5 text-amber-900 dark:bg-amber-900/40 dark:text-amber-100">
                  cached
                </span>
              ) : null}
              <span>{new Date(data.scrapedAt).toLocaleString()}</span>
            </div>
          </div>

          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            <span className="font-medium text-zinc-800 dark:text-zinc-200">
              Meta description
            </span>
            <br />
            {data.metaDescription ?? "—"}
          </p>

          <div>
            <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              Headings (h1–h3)
            </h3>
            <HeadingList items={data.headings} />
          </div>

          <div>
            <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              Links ({data.links.length})
            </h3>
            <LinkTable items={data.links} />
          </div>
        </section>
      ) : null}

      {data ? (
        <section>
          <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            Plain text
          </h3>
          <pre className="max-h-80 overflow-auto whitespace-pre-wrap rounded-lg border border-zinc-200 bg-white p-4 text-xs leading-relaxed text-zinc-800 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200">
            {data.plaintext}
          </pre>
        </section>
      ) : null}

      <section>
        <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
          Raw JSON
        </h3>
        <JsonPanel data={data} />
      </section>
    </div>
  );
}
