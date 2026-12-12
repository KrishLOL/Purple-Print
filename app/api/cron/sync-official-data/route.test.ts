import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";

const URL_BASE = "https://example.test/api/cron/sync-official-data";

function call(auth?: string, query = "") {
  return GET(new Request(URL_BASE + query, { headers: auth ? { authorization: auth } : {} }));
}

describe("sync-official-data cron", () => {
  const fetchMock = vi.fn(async () => new Response(null, { status: 204 }));

  beforeEach(() => {
    vi.stubEnv("CRON_SECRET", "s3cret-value-for-tests");
    vi.stubEnv("GITHUB_DISPATCH_TOKEN", "token");
    vi.stubEnv("VERCEL_GIT_REPO_OWNER", "owner");
    vi.stubEnv("VERCEL_GIT_REPO_SLUG", "repo");
    vi.stubGlobal("fetch", fetchMock);
    vi.useFakeTimers({ toFake: ["Date"] });
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.useRealTimers();
    fetchMock.mockClear();
  });

  it("rejects calls without the cron secret", async () => {
    expect((await call()).status).toBe(401);
    expect((await call("Bearer wrong")).status).toBe(401);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("refuses to run when not configured", async () => {
    vi.stubEnv("CRON_SECRET", "");
    expect((await call("Bearer ")).status).toBe(503);
    vi.stubEnv("CRON_SECRET", "s3cret-value-for-tests");
    vi.stubEnv("GITHUB_DISPATCH_TOKEN", "");
    expect((await call("Bearer s3cret-value-for-tests")).status).toBe(503);
  });

  it("only re-enables the workflow outside July", async () => {
    vi.setSystemTime(new Date("2027-03-01T13:17:00Z"));
    const res = await call("Bearer s3cret-value-for-tests");
    expect(await res.json()).toEqual({ ok: true, action: "checked" });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0]).toMatchObject([
      "https://api.github.com/repos/owner/repo/actions/workflows/sync-official-data.yml/enable",
      { method: "PUT" },
    ]);
  });

  it("starts the workflow in July, or when forced", async () => {
    vi.setSystemTime(new Date("2027-07-01T13:17:00Z"));
    expect(await (await call("Bearer s3cret-value-for-tests")).json()).toEqual({ ok: true, action: "dispatched" });
    expect(fetchMock).toHaveBeenLastCalledWith(
      "https://api.github.com/repos/owner/repo/actions/workflows/sync-official-data.yml/dispatches",
      expect.objectContaining({ method: "POST", body: JSON.stringify({ ref: "main" }) }),
    );

    vi.setSystemTime(new Date("2027-03-01T13:17:00Z"));
    expect(await (await call("Bearer s3cret-value-for-tests", "?force=1")).json()).toEqual({ ok: true, action: "dispatched" });
  });

  it("reports GitHub errors", async () => {
    vi.setSystemTime(new Date("2027-07-01T13:17:00Z"));
    fetchMock.mockImplementationOnce(async () => new Response(null, { status: 403 }));
    expect((await call("Bearer s3cret-value-for-tests")).status).toBe(502);
  });
});
