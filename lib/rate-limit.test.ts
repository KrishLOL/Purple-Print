import "dotenv/config";
import { afterAll, describe, expect, it, vi } from "vitest";
import { isRateLimited } from "./rate-limit";
import { prisma } from "./db";

// Hits the real dev database rather than mocking Prisma -- the whole point
// of the Postgres-backed rewrite is that concurrent callers (standing in
// for separate serverless instances) share one count instead of each
// tracking its own, which an in-memory mock couldn't meaningfully verify.
describe("isRateLimited", () => {
  const key = `test:rate-limit:${Date.now()}`;

  afterAll(async () => {
    await prisma.rateLimitBucket.deleteMany({ where: { key: { startsWith: key } } });
  });

  it("blocks once the limit is reached within a window, and persists the count", async () => {
    const results = [
      await isRateLimited(key, 3, 60_000),
      await isRateLimited(key, 3, 60_000),
      await isRateLimited(key, 3, 60_000),
      await isRateLimited(key, 3, 60_000),
    ];
    expect(results).toEqual([false, false, false, true]);

    const bucket = await prisma.rateLimitBucket.findUniqueOrThrow({ where: { key } });
    expect(bucket.count).toBe(4);
  });

  it("concurrent callers against the same key share one count", async () => {
    const concurrentKey = `${key}:concurrent`;
    const outcomes = await Promise.all(
      Array.from({ length: 10 }, () => isRateLimited(concurrentKey, 5, 60_000)),
    );
    // Exactly 5 of 10 simultaneous callers should be let through -- an
    // in-memory-per-instance limiter could let far more than 5 through if
    // instances didn't share state; one shared Postgres counter can't.
    expect(outcomes.filter((blocked) => !blocked)).toHaveLength(5);
  });

  it("a new window resets the count", async () => {
    const shortKey = `${key}:short-window`;
    const windowMs = 60_000;
    // Windows are aligned to the clock, so with real time the first two
    // calls can straddle a boundary on a slow machine and the second one
    // lands in a fresh window. Control the clock instead (Date only, so the
    // database driver's own timers are untouched).
    vi.useFakeTimers({ toFake: ["Date"] });
    try {
      const windowStart = Math.ceil(Date.now() / windowMs) * windowMs;
      vi.setSystemTime(windowStart + 1_000);
      expect(await isRateLimited(shortKey, 1, windowMs)).toBe(false);
      expect(await isRateLimited(shortKey, 1, windowMs)).toBe(true);
      vi.setSystemTime(windowStart + windowMs + 1_000);
      expect(await isRateLimited(shortKey, 1, windowMs)).toBe(false);
    } finally {
      vi.useRealTimers();
    }
  });
});
