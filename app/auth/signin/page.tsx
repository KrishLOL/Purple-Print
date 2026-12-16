import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { signInWithEmail } from "@/app/auth/actions";
import { LogoMark } from "@/components/brand/logo";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage() {
  return (
    <main className="animate-fade-up mx-auto flex max-w-md flex-1 flex-col justify-center px-4 py-16 sm:px-8">
      <div className="card relative overflow-hidden p-6 shadow-lg sm:p-8">
        <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent to-transparent" />
        <LogoMark className="mb-5 h-10 w-10" />
        <h1 className="text-2xl font-semibold sm:text-[1.75rem]">Sign in</h1>
        <p className="mt-2 text-sm text-text-muted">
          Purpleprint is for Western Engineering students. Sign-in is restricted to{" "}
          <span className="font-num">@uwo.ca</span> addresses — we&rsquo;ll email you a code, no
          password needed.
        </p>
  
        <form action={signInWithEmail} className="mt-6 space-y-3">
          <label htmlFor="email" className="block text-xs font-medium text-text-muted">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            placeholder="you@uwo.ca"
            className="w-full border border-border bg-surface px-3.5 py-2.5 text-sm text-text placeholder:text-text-muted focus:border-accent focus:outline-none"
          />
          <Button type="submit" variant="primary" className="w-full">
            Send sign-in code
          </Button>
        </form>
      </div>
    </main>
  );
}
