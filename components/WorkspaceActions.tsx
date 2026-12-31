"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import Icon from "@/components/Icon";

export function CreateWorkspaceForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = name.trim();
    if (trimmedName.length < 1 || trimmedName.length > 120) {
      setMessage("Workspace name must be between 1 and 120 characters.");
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setMessage("Workspace creation is unavailable until Supabase is configured.");
      return;
    }

    setIsSubmitting(true);
    setMessage("");
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      setIsSubmitting(false);
      setMessage("Your session could not be verified. Sign in again and retry.");
      return;
    }

    const { error } = await supabase.from("workspaces").insert({
      name: trimmedName,
      created_by: user.id,
    });
    setIsSubmitting(false);
    if (error) {
      setMessage("Workspace could not be created. Confirm the tenant-isolation migrations are installed.");
      return;
    }

    setName("");
    setMessage("Workspace created.");
    router.refresh();
  }

  return (
    <div>
      <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-3 sm:flex-row">
        <label className="sr-only" htmlFor="workspace-name">Workspace name</label>
        <input
          id="workspace-name"
          name="workspaceName"
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={120}
          required
          className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
          placeholder="Company or team name"
        />
        <button
          type="submit"
          disabled={isSubmitting || !name.trim()}
          className="rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Creating..." : "Create workspace"}
        </button>
      </form>
      {message && <p className="mt-3 text-sm text-slate-600" role="status" aria-live="polite">{message}</p>}
    </div>
  );
}

export function WorkspaceRowActions({ workspaceId, currentName }: { workspaceId: string; currentName: string }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(currentName);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleRename(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    setBusy(true);
    setError("");
    const { error: updateError } = await supabase.from("workspaces").update({ name: trimmed }).eq("id", workspaceId);
    setBusy(false);
    if (updateError) {
      setError("Could not rename workspace. Admin or owner role required.");
      return;
    }
    setEditing(false);
    router.refresh();
  }

  async function handleDelete() {
    if (!window.confirm(`Delete workspace "${currentName}" and all records inside it? This cannot be undone.`)) return;
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    setBusy(true);
    setError("");
    const { error: deleteError } = await supabase.from("workspaces").delete().eq("id", workspaceId);
    setBusy(false);
    if (deleteError) {
      setError("Could not delete workspace. Admin or owner role required.");
      return;
    }
    router.refresh();
  }

  return (
    <div className="flex flex-col items-end gap-1">
      {editing ? (
        <form onSubmit={handleRename} className="flex items-center gap-2">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={120}
            required
            className="w-40 rounded-md border border-slate-300 px-2 py-1 text-xs"
          />
          <button type="submit" disabled={busy} className="rounded bg-brand-600 px-2.5 py-1 text-xs font-medium text-white">Save</button>
          <button type="button" onClick={() => setEditing(false)} className="rounded border border-slate-200 px-2 py-1 text-xs text-slate-600">Cancel</button>
        </form>
      ) : (
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setEditing(true)} className="rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50">
            Rename
          </button>
          <button type="button" disabled={busy} onClick={handleDelete} aria-label={`Delete ${currentName}`} className="rounded-md border border-slate-200 p-1.5 text-slate-400 hover:border-red-200 hover:bg-red-50 hover:text-red-600">
            <Icon name="trash" size={14} />
          </button>
        </div>
      )}
      {error && <p className="text-[11px] text-red-700">{error}</p>}
    </div>
  );
}

export function SignOutButton() {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function signOut() {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setMessage("Sign-out is unavailable until Supabase is configured.");
      return;
    }

    setIsSubmitting(true);
    setMessage("");
    const { error } = await supabase.auth.signOut();
    if (error) {
      setIsSubmitting(false);
      setMessage("Sign-out failed. Retry or close this browser session.");
      return;
    }

    window.location.href = "/sign-in";
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={signOut}
        disabled={isSubmitting}
        className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
      >
        {isSubmitting ? "Signing out..." : "Sign out"}
      </button>
      {message && <p className="text-xs text-red-700" role="status">{message}</p>}
    </div>
  );
}
