import Link from "next/link";
import { redirect } from "next/navigation";
import { CreateWorkspaceForm, SignOutButton, WorkspaceRowActions } from "@/components/WorkspaceActions";
import Icon from "@/components/Icon";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function WorkspacePage() {
  const supabase = await createSupabaseServerClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-800" role="alert">
        Your session could not be verified. Please sign in again.
      </div>
    );
  }
  if (!user) redirect("/sign-in");

  const { data: workspaces, error } = await supabase
    .from("workspaces")
    .select("id, name, created_at")
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-700">Live workspace</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">Your workspaces</h1>
          <p className="mt-2 text-sm text-slate-600">
            Signed in as <span className="font-medium text-slate-800">{user.email ?? "verified user"}</span>. Every table is isolated per workspace with PostgreSQL row-level security.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/overview" className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
            Demo workspace
          </Link>
          <SignOutButton />
        </div>
      </div>

      {error ? (
        <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900" role="alert">
          Workspaces could not be loaded. Confirm the tenant-isolation migrations in <code>supabase/migrations/</code> are installed and try again.
        </p>
      ) : (
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="font-semibold text-slate-900">Workspace access</h2>
          {workspaces?.length ? (
            <ul className="mt-4 divide-y divide-slate-100">
              {workspaces.map((workspace) => (
                <li key={workspace.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
                  <div className="min-w-0">
                    <Link href={`/workspace/${workspace.id}`} className="text-base font-semibold text-slate-900 hover:text-brand-700">
                      {workspace.name}
                    </Link>
                    <p className="mt-1 text-xs text-slate-500">Created {new Date(workspace.created_at).toLocaleDateString()}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <WorkspaceRowActions workspaceId={workspace.id} currentName={workspace.name} />
                    <Link
                      href={`/workspace/${workspace.id}`}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-700"
                    >
                      Open
                      <Icon name="arrowRight" size={14} />
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-slate-600">You do not have a workspace yet. Create one below to start managing real leads, deals, meetings, insights, and outreach.</p>
          )}
          <CreateWorkspaceForm />
        </section>
      )}
    </div>
  );
}
