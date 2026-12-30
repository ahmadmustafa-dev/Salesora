"use client";

import { FormEvent, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import Icon from "@/components/Icon";

export default function SignInForm({ nextPath }: { nextPath: string }) {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isOAuth, setIsOAuth] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setMessage("Sign-in is unavailable until Supabase is configured.");
      return;
    }

    setIsSubmitting(true);
    setMessage("");
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
      },
    });
    setIsSubmitting(false);
    setMessage(
      error
        ? "We could not send a sign-in link. Check the email address or try again later."
        : "If this email can sign in, a secure link will arrive shortly.",
    );
  }

  async function signInWithGoogle() {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setMessage("Sign-in is unavailable until Supabase is configured.");
      return;
    }

    setIsOAuth(true);
    setMessage("");
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
      },
    });
    if (error) {
      setIsOAuth(false);
      setMessage("We could not start Google sign-in. Try again later.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <label htmlFor="email" className="block text-sm font-medium text-slate-700">
        Work email
      </label>
      <input
        id="email"
        name="email"
        type="email"
        autoComplete="email"
        required
        maxLength={254}
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
        placeholder="you@company.com"
      />
      <button
        type="submit"
        disabled={isSubmitting || !email.trim()}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? "Sending link..." : "Send sign-in link"}
        {!isSubmitting && <Icon name="arrowRight" size={16} />}
      </button>
      <p className="min-h-5 text-sm text-slate-600" role="status" aria-live="polite">
        {message}
      </p>

      {!isOAuth && (
        <div className="relative space-y-3">
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-slate-200" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-2 text-slate-500">Or continue with</span>
            </div>
          </div>
          <button
            type="button"
            onClick={signInWithGoogle}
            disabled={isOAuth}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-brand-300 hover:bg-brand-50 disabled:opacity-60"
          >
            <span className="flex items-center justify-center w-5 h-5 rounded-full bg-white border border-slate-300">
              <svg
                className="w-3 h-3"
                viewBox="0 0 24 24"
              >
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.19v2.77c3.04 2.45 7.2 4.01 12.04 4.01"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.36-1.39-.36-2.15 0-.78.15-1.52.39-2.21H2.19v2.77c0 .82.23 1.58.59 2.23 1.37 2.43 4.04 4.01 7.2 4.01 1.37 0 2.67-.26 3.86-.75l-3.59-2.77c-1.03.5-2.25.79-3.56.79"
                  fill="#FBBC05"
                />
                <path
                  d="M12 12.45c-1.62 0-3.06-.87-3.86-2.15h-2.95v-2.77c2.61-1.97 5.88-3.2 9.61-3.2 1.64 0 3.18.41 4.5 1.19l3.58-2.77c-3.01-1.9-6.6-3.01-10.36-3.01-5.48 0-10.15 3.88-11.26 9.12l-2.77 2.04c1.21-3.49 4.57-6.01 8.83-6.01 1.78 0 3.43.43 4.87 1.23l-3.63 2.77c-.8-.73-1.82-1.17-2.89-1.17"
                  fill="#EA4335"
                />
              </svg>
            </span>
            <span className="ml-0.5">Google</span>
          </button>
        </div>
      )}
    </form>
  );
}
