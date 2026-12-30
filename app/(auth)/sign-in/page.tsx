import Link from "next/link";
import SignInForm from "@/components/SignInForm";
import { getSafeWorkspacePath } from "@/lib/auth/redirect";
import { getSupabasePublicConfig } from "@/lib/supabase/config";
import SignInPageClient from "./page-client";

type SignInPageProps = {
  searchParams: Promise<{ error?: string; next?: string }>;
};

export default async function SignInPage({ searchParams }: SignInPageProps) {
  const params = await searchParams;
  const isConfigured = Boolean(getSupabasePublicConfig());
  const nextPath = getSafeWorkspacePath(params.next ?? null);
  const errorMessage =
    params.error === "setup"
      ? "Live workspace sign-in is not configured yet. Add the Supabase URL and public anon key to the server environment."
      : params.error === "verification_failed"
        ? "We could not verify this session. Request a new sign-in link."
        : params.error === "callback"
          ? "That sign-in link is invalid or expired. Request a new one."
          : "";

  return (
    <SignInPageClient
      isConfigured={isConfigured}
      nextPath={nextPath}
      errorMessage={errorMessage}
    />
  );
}
