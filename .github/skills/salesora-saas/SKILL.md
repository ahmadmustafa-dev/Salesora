---
name: salesora-saas
description: Use for Salesora go-to-market product implementation, deal intelligence, buyer discovery, outreach, meeting summaries, forecasting, and voice-of-customer features.
---

# Salesora SaaS Workflow

## Apply This Skill When

- Adding discovery, lead enrichment, outreach, meeting, pipeline, forecast, or insight functionality.
- Improving explainability or evidence quality in sales workflows.
- Extending the Next.js app without breaking existing static or interactive behavior.

## Implementation Rules

1. Inspect types, seed data, engine functions, and existing routes before editing.
2. Keep the UI consistent with the existing Tailwind and Card patterns.
3. Make sales recommendations traceable to visible evidence.
4. Avoid claiming live integrations unless they are actually implemented.
5. Use static seed data only for demonstrations; isolate future API boundaries.
6. Test route rendering and production build after each completed feature slice.

## Verification

- Run `npm run build`.
- Start the app and check every changed route.
- Confirm responsive behavior for desktop and mobile.
- Check that no TypeScript or runtime errors appear.
