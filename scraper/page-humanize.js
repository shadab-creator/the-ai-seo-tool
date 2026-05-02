const { humanDelay } = require("../utils/human-delay");

/** @param {import("playwright").Page} page */
async function nudgeViewportFocus(page) {
  const vw = await page.viewportSize();
  const w = vw?.width ?? 1280;
  const h = vw?.height ?? 720;
  const cx = Math.min(w - 40, Math.max(40, Math.round(w * (0.35 + Math.random() * 0.3))));
  const cy = Math.min(h - 40, Math.max(40, Math.round(h * (0.2 + Math.random() * 0.25))));
  await page.mouse.move(cx, cy, { steps: 8 + Math.floor(Math.random() * 10) });
  await humanDelay(page, 120, 450);
}

/**
 * Scroll in small steps so below-the-fold / lazy content can mount, then wait until
 * scroll height stops growing while the viewport is at the bottom.
 * Finally scrolls back to the top so extraction runs against a consistent DOM snapshot.
 *
 * @param {import("playwright").Page} page
 * @param {object} [options]
 * @param {number} [options.tolerancePx] How close to the bottom counts as "at bottom"
 * @param {number} [options.maxSteps] Safety cap on wheel iterations
 * @param {number} [options.stableAtBottomRounds] Consecutive stable-bottom rounds before stopping
 */
async function gradualScrollUntilLazyStable(page, options = {}) {
  const tolerancePx = options.tolerancePx ?? 72;
  const maxSteps = options.maxSteps ?? 90;
  const stableAtBottomRounds = options.stableAtBottomRounds ?? 4;

  let prevScrollHeight = await page.evaluate(
    () => document.documentElement.scrollHeight
  );
  let stableBottomCount = 0;

  for (let step = 0; step < maxSteps; step++) {
    const innerHeight = await page.evaluate(() => window.innerHeight);
    const wheelChunk = Math.max(
      100,
      Math.floor(innerHeight * (0.18 + Math.random() * 0.22))
    );

    await page.mouse.wheel(0, wheelChunk);
    await humanDelay(page, 90, 280);

    if (Math.random() < 0.35) {
      await page.mouse.wheel(0, Math.floor(wheelChunk * (0.25 + Math.random() * 0.25)));
      await humanDelay(page, 50, 160);
    }

    try {
      await page.waitForLoadState("networkidle", { timeout: 950 });
    } catch {
      /* Google often never goes fully idle; ignore */
    }

    await humanDelay(page, 100, 280);

    const metrics = await page.evaluate(() => ({
      scrollTop: window.scrollY,
      innerHeight: window.innerHeight,
      scrollHeight: document.documentElement.scrollHeight,
    }));

    const atBottom =
      metrics.scrollTop + metrics.innerHeight >=
      metrics.scrollHeight - tolerancePx;

    if (metrics.scrollHeight > prevScrollHeight + 8) {
      prevScrollHeight = metrics.scrollHeight;
      stableBottomCount = 0;
      continue;
    }

    prevScrollHeight = metrics.scrollHeight;

    if (atBottom) {
      stableBottomCount += 1;
      if (stableBottomCount >= stableAtBottomRounds) {
        break;
      }
    } else {
      stableBottomCount = 0;
    }
  }

  try {
    await page.waitForLoadState("load", { timeout: 5000 });
  } catch {
    /* non-fatal */
  }

  await humanDelay(page, 350, 800);

  await page.evaluate(() => {
    window.scrollTo(0, 0);
  });
  await humanDelay(page, 280, 650);
}

module.exports = { nudgeViewportFocus, gradualScrollUntilLazyStable };
