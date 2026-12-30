import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import LiveWorkspaceClient from "@/components/LiveWorkspaceClient";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/database.types";

type PageProps = {
  params: Promise<{ id: string }>;
};

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function WorkspaceDetailPage({ params }: PageProps) {
  const { id } = await params;
  if (!UUID_PATTERN.test(id)) notFound();

  const supabase = await createSupabaseServerClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) redirect(`/sign-in?next=${encodeURIComponent(`/workspace/${id}`)}`);

  const { data: workspace, error: workspaceError } = await supabase
    .from("workspaces")
    .select("id, name, created_at")
    .eq("id", id)
    .maybeSingle();

  if (workspaceError) {
    return (
      <div className="space-y-4 rounded-xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900" role="alert">
        <p className="font-semibold">Workspace data could not be loaded.</p>
        <p>Confirm both migrations in <code>supabase/migrations/</code> have been applied to your Supabase database.</p>
        <Link href="/workspace" className="inline-flex font-semibold text-brand-700 underline">Back to workspaces</Link>
      </div>
    );
  }

  if (!workspace) notFound();

  const [leadsRes, dealsRes, committeeRes, meetingsRes, insightsRes, sequencesRes, stepsRes, membersRes, invitesRes, subRes] =
    await Promise.all([
      supabase.from("leads").select("*").eq("workspace_id", id).order("created_at", { ascending: false }),
      supabase.from("deals").select("*").eq("workspace_id", id).order("created_at", { ascending: false }),
      supabase.from("committee_members").select("*").eq("workspace_id", id),
      supabase.from("meetings").select("*").eq("workspace_id", id).order("meeting_date", { ascending: false }),
      supabase.from("product_insights").select("*").eq("workspace_id", id).order("last_seen", { ascending: false }),
      supabase.from("sequences").select("*").eq("workspace_id", id).order("created_at", { ascending: false }),
      supabase.from("sequence_steps").select("*").eq("workspace_id", id).order("day", { ascending: true }),
      supabase.from("workspace_members").select("*").eq("workspace_id", id).order("created_at", { ascending: true }),
      supabase.from("workspace_invitations").select("*").eq("workspace_id", id).order("created_at", { ascending: false }),
      supabase.from("workspace_subscriptions").select("*").eq("workspace_id", id).maybeSingle(),
    ]);

  const schemaMissing = [leadsRes, dealsRes, committeeRes, meetingsRes, insightsRes, sequencesRes, stepsRes, invitesRes, subRes]
    .some((res) => Boolean(res.error));

  if (schemaMissing) {
    return (
      <div className="space-y-4 rounded-xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900" role="alert">
        <p className="font-semibold">Salesora CRM schema migration required.</p>
        <p>Run <code>supabase/migrations/20261229010000_salesora_crm_schema.sql</code> in your Supabase SQL Editor or via Supabase CLI, then refresh this page.</p>
        <Link href="/workspace" className="inline-flex font-semibold text-brand-700 underline">Back to workspaces</Link>
      </div>
    );
  }

  return (
    <LiveWorkspaceClient
      workspace={workspace}
      currentUserId={user.id}
      currentUserEmail={user.email ?? ""}
      initialLeads={(leadsRes.data ?? []) as Database["public"]["Tables"]["leads"]["Row"][]}
      initialDeals={(dealsRes.data ?? []) as Database["public"]["Tables"]["deals"]["Row"][]}
      initialCommittee={(committeeRes.data ?? []) as Database["public"]["Tables"]["committee_members"]["Row"][]}
      initialMeetings={(meetingsRes.data ?? []) as Database["public"]["Tables"]["meetings"]["Row"][]}
      initialInsights={(insightsRes.data ?? []) as Database["public"]["Tables"]["product_insights"]["Row"][]}
      initialSequences={(sequencesRes.data ?? []) as Database["public"]["Tables"]["sequences"]["Row"][]}
      initialSteps={(stepsRes.data ?? []) as Database["public"]["Tables"]["sequence_steps"]["Row"][]}
      initialMembers={(membersRes.data ?? []) as Database["public"]["Tables"]["workspace_members"]["Row"][]}
      initialInvites={(invitesRes.data ?? []) as Database["public"]["Tables"]["workspace_invitations"]["Row"][]}
      subscription={subRes.data ?? null}
    />
  );
}
