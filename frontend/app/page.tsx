import { ScrapePanel } from "@/components/ScrapePanel";

export default function Home() {
  return (
    <div className="flex min-h-full flex-1 flex-col items-center bg-zinc-50 px-4 py-16 dark:bg-zinc-950">
      <main className="flex w-full max-w-3xl flex-col gap-2">
        <p className="text-xs font-medium uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
          Page scraper
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          Extract structure from any page
        </h1>
        <p className="mb-8 max-w-xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          Paste a public <code className="rounded bg-zinc-200 px-1 py-0.5 text-xs dark:bg-zinc-800">https</code> URL.
          The NestJS API uses Playwright (headless Chromium) — not Puppeteer — then this UI shows a summary,
          plain text, and structured JSON (without duplicating plaintext in JSON).
        </p>
        <ScrapePanel />
      </main>
    </div>
  );
}
