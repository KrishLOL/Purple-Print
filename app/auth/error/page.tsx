import type { Metadata } from "next";
import Link from "next/link";
import { LogoMark } from "@/components/brand/logo";

export const metadata: Metadata = { title: "Sign-in error" };

const MESSAGES: Record<string, string> = {
  domain: "Only @uwo.ca email addresses can sign in to Purpleprint.",
  banned: "This account has been suspended. Contact us if you think that's a mistake.",
  "send-failed": "We couldn't send that sign-in code — you may be sending requests too quickly. Try again shortly.",
  Verification: "That sign-in code is invalid or has expired. Request a new one.",
  AccessDenied: "Access denied for that account.",
  Configuration: "Sign-in is temporarily unavailable. Try again later.",
};

export default async function AuthErrorPage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string; error?: string }>;
}) {
  const { reason, error } = await searchParams;
  const message = MESSAGES[reason ?? error ?? ""] ?? "Something went wrong signing you in.";

  return (
    <main className="animate-fade-up mx-auto flex max-w-md flex-1 flex-col justify-center px-4 py-16 text-center sm:px-8">
      <div className="card relative overflow-hidden p-6 shadow-lg sm:p-8">
        <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent to-transparent" />
        <LogoMark className="mx-auto mb-5 h-10 w-10" />
        <h1 className="text-2xl font-semibold text-bad">Sign-in error</h1>
        <p className="mt-2 text-sm text-text-muted">{message}</p>
        <Link href="/auth/signin" className="btn btn-secondary mt-6">
          Back to sign in
        </Link>
      </div>
    </main>
  );
}
