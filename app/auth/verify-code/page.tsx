import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { VerifyCodeForm } from "@/components/auth/verify-code-form";
import { LogoMark } from "@/components/brand/logo";

export const metadata: Metadata = { title: "Enter your code" };

export default async function VerifyCodePage() {
  const email = (await cookies()).get("pending-signin-email")?.value;
  if (!email) redirect("/auth/signin");

  return (
    <main className="animate-fade-up mx-auto flex max-w-md flex-1 flex-col justify-center px-4 py-16 text-center sm:px-8">
      <div className="card relative overflow-hidden p-6 shadow-lg sm:p-8">
        <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent to-transparent" />
        <LogoMark className="mx-auto mb-5 h-10 w-10" />
        <h1 className="text-2xl font-semibold sm:text-[1.75rem]">Enter your code</h1>
        <p className="mt-2 text-sm text-text-muted">
          We sent a 6-digit code to <span className="font-num">{email}</span>. It expires in 15
          minutes.
        </p>
        <VerifyCodeForm />
      </div>
    </main>
  );
}
