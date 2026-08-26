# Development Rules for Claude

## Before coding

Read:

- `CLAUDE.md`
- `REPO_AUDIT.md`
- `PRD.md`
- `ARCHITECTURE.md`
- `DESIGN_SCHEMA.md`

## While coding

1. Prefer existing Zorvi utilities.
2. Avoid unnecessary abstractions.
3. Keep domain logic independent from UI.
4. Keep AI provider logic behind adapters.
5. Keep canvas library details out of persistence models.
6. Validate every external boundary.
7. Write tests alongside behavior.
8. Use migrations for persistent schema changes.
9. Keep generated assets immutable.
10. Use feature flags for risky rollout.

## Never

- rewrite the existing application
- replace the existing framework without explicit approval
- create duplicate auth
- create duplicate database infrastructure
- hardcode API keys
- trust model output without validation
- store only flattened screenshots
- silently alter approved user copy
- silently replace brand assets
- skip tests because the feature is AI-driven

## Commit strategy

Prefer small commits:

1. schema
2. persistence
3. editor
4. layout
5. AI planner
6. asset generation
7. export
8. integration
9. hardening

Each commit should be independently understandable.
