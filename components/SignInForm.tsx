"use client";

import { FormEvent, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import Icon from "@/components/Icon";

type AuthMode = "password" | "magiclink";

export default function SignInForm({ nextPath }: { nextPath: string }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<AuthMode>("password");
  const [isSignUp, setIsSignUp] = useState(false);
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

    const trimmedEmail = email.trim();
    if (!trimmedEmail) return;

    setIsSubmitting(true);
    setMessage("");

    if (mode === "magiclink") {
      const { error } = await supabase.auth.signInWithOtp({
        email: trimmedEmail,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
        },
      });
      setIsSubmitting(false);
      setMessage(
        error
          ? "We could not send a sign-in link. Check the email address or try again later."
          : "If this email can sign in, a secure link will arrive shortly. Check your inbox."
      );
      return;
    }

    if (password.length < 6) {
      setIsSubmitting(false);
      setMessage("Password must be at least 6 characters.");
      return;
    }

    if (isSignUp) {
      const { data, error } = await supabase.auth.signUp({
        email: trimmedEmail,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
        },
      });
      setIsSubmitting(false);
      if (error) {
        setMessage(error.message || "Could not create account. Try again.");
        return;
      }
      if (data.session) {
        window.location.href = nextPath;
        return;
      }
      setMessage("Account created. Check your email to confirm your account, then sign in.");
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({
      email: trimmedEmail,
      password,
    });
    setIsSubmitting(false);
    if (error) {
      const msg = (error.message || "").toLowerCase();
      if (msg.includes("invalid login credentials")) {
        setMessage("Incorrect email or password. If you don't have an account yet, click “Create account”.");
      } else if (msg.includes("email not confirmed")) {
        setMessage("Please confirm your email first, then sign in.");
      } else {
        setMessage(error.message || "Could not sign in. Try again.");
      }
      return;
    }

    window.location.href = nextPath;
  }

  async function signInWithGoogle() {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setMessage("Sign-in is unavailable until Supabase is configured.");
      return;
    }

    setIsOAuth(true);
    setMessage("");
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
        skipBrowserRedirect: false,
      },
    });
    if (error) {
      setIsOAuth(false);
      const msg = (error.message || "").toLowerCase();
      if (msg.includes("provider is not enabled") || msg.includes("unsupported provider")) {
        setMessage("Google sign-in is not enabled in Supabase yet. Please use email sign-in, or enable the Google provider in your Supabase dashboard (Authentication > Providers > Google).");
      } else {
        setMessage("Could not start Google sign-in. Please try again or use email sign-in.");
      }
      return;
    }

    if (data?.url) {
      window.location.assign(data.url);
      return;
    }

    setIsOAuth(false);
    setMessage("Could not start Google sign-in. Please try again.");
  }

  const canSubmit = mode === "magiclink"
    ? email.trim().length > 0
    : email.trim().length > 0 && password.length >= 6;

  const submitLabel = isSubmitting
    ? (mode === "magiclink" ? "Sending link..." : (isSignUp ? "Creating account..." : "Signing in..."))
    : (mode === "magiclink" ? "Send sign-in link" : (isSignUp ? "Create account" : "Sign in with email"));

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex gap-2 rounded-lg bg-slate-100 p-1 text-xs font-medium">
        <button
          type="button"
          onClick={() => { setMode("password"); setMessage(""); }}
          className={`flex-1 rounded-md px-3 py-2 transition ${mode === "password" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"}`}
        >
          Email & password
        </button>
        <button
          type="button"
          onClick={() => { setMode("magiclink"); setMessage(""); }}
          className={`flex-1 rounded-md px-3 py-2 transition ${mode === "magiclink" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"}`}
        >
          Magic link
        </button>
      </div>

      <div>
        <label htmlFor="email" className="block text-sm font-medium text-slate-700">
          {mode === "magiclink" ? "Work email" : "Email"}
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
          className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
          placeholder={mode === "magiclink" ? "you@company.com" : "yourmail@gmail.com"}
        />
      </div>
      {mode === "password" && (
        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="password" className="block text-sm font-medium text-slate-700">
              Password
            </label>
            <button
              type="button"
              onClick={() => { setIsSignUp((v) => !v); setMessage(""); }}
              className="text-xs font-medium text-brand-700 hover:text-brand-800"
            >
              {isSignUp ? "Have an account? Sign in" : "Create account"}
            </button>
          </div>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete={isSignUp ? "new-password" : "current-password"}
            required
            minLength={6}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
            placeholder={isSignUp ? "Create a password (min 6 chars)" : "Enter your password"}
          />
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting || !canSubmit}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitLabel}
        {!isSubmitting && <Icon name="arrowRight" size={16} />}
      </button>

      {mode === "password" && (
        <p className="text-center text-xs text-slate-500">
          {isSignUp ? "Already using Salesora?" : "No password yet?"}{" "}
          <button type="button" onClick={() => { setIsSignUp((v) => !v); setMessage(""); }} className="font-medium text-brand-700 hover:text-brand-800">
            {isSignUp ? "Sign in" : "Create an account"}
          </button>
        </p>
      )}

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
            className="flex w-full items-center justify-center gap-3 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50 disabled:opacity-60"
          >
                        <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            <span>Continue with Google</span>
          </button>
        </div>
      )}
    </form>
  );
}
