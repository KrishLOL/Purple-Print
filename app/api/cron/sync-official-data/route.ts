import { timingSafeEqual } from "node:crypto";

/**
 * Called by Vercel Cron on the 1st of every month (vercel.json). In July it
 * starts the "Sync official data" GitHub workflow, which checks courses and
 * professors against Western's official sources and opens a pull request.
 *
 * Every call also re-enables that workflow (GitHub pauses scheduled
 * workflows on repositories with no recent activity) and so uses the token
 * monthly (GitHub removes tokens left unused for a year).
 *
 * Environment: CRON_SECRET (Vercel sends it as a bearer token) and
 * GITHUB_DISPATCH_TOKEN (a fine-grained token for this repository with
 * Actions: read and write). Add ?force=1 to start the workflow in any month.
 */

export const dynamic = "force-dynamic";

const WORKFLOW_FILE = "sync-official-data.yml";
const SYNC_MONTH = 6; // July, zero-based: the next year's calendar is out by then.

function authorized(request: Request, secret: string): boolean {
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${secret}`);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return Response.json({ error: "CRON_SECRET is not set" }, { status: 503 });
  if (!authorized(request, secret)) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const token = process.env.GITHUB_DISPATCH_TOKEN;
  if (!token) return Response.json({ error: "GITHUB_DISPATCH_TOKEN is not set" }, { status: 503 });

  const repo = `${process.env.VERCEL_GIT_REPO_OWNER || "KrishLOL"}/${process.env.VERCEL_GIT_REPO_SLUG || "Purple-Print"}`;
  const workflow = `https://api.github.com/repos/${repo}/actions/workflows/${WORKFLOW_FILE}`;
  const headers = {
    Accept: "application/vnd.github+json",
    Authorization: `Bearer ${token}`,
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "purpleprint-cron",
  };

  const enabled = await fetch(`${workflow}/enable`, { method: "PUT", headers });
  if (!enabled.ok) {
    return Response.json({ error: `GitHub refused to enable the workflow (HTTP ${enabled.status})` }, { status: 502 });
  }

  const force = new URL(request.url).searchParams.get("force") === "1";
  if (!force && new Date().getUTCMonth() !== SYNC_MONTH) {
    return Response.json({ ok: true, action: "checked" });
  }

  const dispatched = await fetch(`${workflow}/dispatches`, {
    method: "POST",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({ ref: "main" }),
  });
  if (!dispatched.ok) {
    return Response.json({ error: `GitHub refused to start the workflow (HTTP ${dispatched.status})` }, { status: 502 });
  }
  return Response.json({ ok: true, action: "dispatched" });
}
