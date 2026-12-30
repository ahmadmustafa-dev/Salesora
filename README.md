# Salesora

Salesora is a Next.js App Router revenue intelligence SaaS featuring:

- **Marketing Landing Page (`/`)**: Hero with aligned live-demo preview, problem/approach narrative, platform capabilities, differentiators, interactive monthly/annual pricing toggle, FAQ accordion, founder section, mobile navigation drawer, SEO metadata (`sitemap.ts`, `robots.ts`, `icon.svg`), and legal pages (`/privacy`, `/terms`).
- **Interactive Demo Workspace** (no sign-up required, saved in browser `localStorage` with one-click reset):
  - `/overview` — Dynamic KPIs, risk-prioritized open deals, worst/likely/best forecast scenarios, recent meeting pulse, reset demo data.
  - `/discover` — Search, sort, filter, add/delete leads, toggle reviewed status, convert lead to pipeline deal, launch outreach draft.
  - `/outreach` — Create/save multi-channel sequences (email, LinkedIn, phone, task), edit subject/body inline, add/remove steps, update step status, copy draft.
  - `/meetings` — Search/filter calls by deal & sentiment, log new meetings with transcript evidence, auto-extract voice-of-customer insights into deals.
  - `/pipeline` — Switch between **Cards** and **Stage Board** views, create/delete deals, update stage & value, edit buying-committee roles & engagement, manage next steps, log objections/signals, inspect explainable risk score & confidence.
  - `/insights` — Dynamic voice-of-customer aggregation filtered by type & product area, plus live win/loss learning loop (closed outcomes vs. open watch items).
  - `/ask` — Deterministic evidence search across current deals, meetings, customer signals, and leads with source-type filters and deep links.
- **Authenticated Multi-Tenant Live Workspace** (Supabase Auth + PostgreSQL RLS):
  - `/sign-in` & `/auth/callback` — Passwordless email sign-in link with open-redirect protection.
  - `/workspace` — List, create, rename, and delete tenant-isolated workspaces.
  - `/workspace/[id]` — Full live workspace backed by Supabase PostgreSQL CRUD for leads, deals, committee members, meetings, insights, outreach sequences/steps, Ask search, team invitations, and read-only subscription state.

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Verification Commands

```bash
npm run typecheck
npm test
npm run build
```

## External Configuration Checklist (Required for Production Live Mode)

The public landing page and interactive demo work immediately with zero credentials. To enable live multi-tenant accounts and billing:

1. **Supabase**: Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Apply both migrations in order:
   - `supabase/migrations/20261229000000_workspace_tenant_rls.sql`
   - `supabase/migrations/20261229010000_salesora_crm_schema.sql`
   See [SUPABASE_SETUP.md](./SUPABASE_SETUP.md) for full details.
2. **Site URL**: Set `NEXT_PUBLIC_SITE_URL` to your production HTTPS origin for `robots.txt` and `sitemap.xml`.
3. **Billing / Connectors (Optional)**: Stripe checkout webhooks, email delivery (Resend/SMTP), CRM sync (Salesforce/HubSpot), call transcription, and LLM API integrations are intentionally not enabled without your provider credentials.
