# Supabase live-workspace setup

The public Salesora demo uses interactive sample data saved in browser `localStorage`. The live workspace (`/workspace` and `/workspace/[id]`) uses Supabase email-link authentication and PostgreSQL row-level security for workspaces, team members, invitations, leads, deals, buying committees, meetings, product insights, outreach sequences, and subscription status.

## Configure the project

1. Create a Supabase project and enable the Email provider under **Authentication → Providers**.
2. Set the Site URL to your app origin and add the callback URL to the allowed redirect URLs:
   - Local: `http://localhost:3000/auth/callback`
   - Production: `https://YOUR_APP_HOST/auth/callback`
3. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SUPABASE_URL` plus `NEXT_PUBLIC_SUPABASE_ANON_KEY` using the project's URL and public anon/publishable key. Never put a service-role key in the browser or in these variables.
4. Apply **both** SQL migrations in order via the Supabase SQL Editor or Supabase CLI:
   - `supabase/migrations/20261229000000_workspace_tenant_rls.sql`
   - `supabase/migrations/20261229010000_salesora_crm_schema.sql`
5. Run `npm run dev`, open `/sign-in`, and request an email link. Confirm it returns to `/workspace`, create a workspace, open it, add leads/deals/meetings/sequences, refresh, and sign out.

## Before production

- Configure the production host's `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and allowed callback URL.
- Test two separate authenticated users and verify each sees only workspaces they belong to. Test direct database/API access as well as the UI; row-level security is the tenant boundary.
- Set up rate limits, email delivery, abuse protection (including CAPTCHA where appropriate), account recovery, monitoring, and a tested database backup/restore process in Supabase.
- If enabling paid subscriptions, wire Stripe Checkout and a verified server-side webhook handler to update `public.workspace_subscriptions` (members have read-only access to this table).
- Run the live sign-in, callback, workspace creation, CRUD persistence, and cross-tenant access checks against the configured project.
