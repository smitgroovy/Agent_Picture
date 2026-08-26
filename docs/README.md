# Zorvi Creative Studio Engineering Specification

This directory contains the engineering source of truth for implementing an AI-powered, fully editable marketing-design system inside Zorvi.

## Product outcome

A Zorvi user can provide a campaign/content brief and receive a professional social creative that behaves like a structured design file rather than a flattened AI image.

### Core promise

**AI creates the design. The user owns and can edit every important element.**

## Documentation map

| File | Purpose |
|---|---|
| `CLAUDE.md` | Master instructions for Claude Code |
| `PRD.md` | Product requirements |
| `ARCHITECTURE.md` | System architecture |
| `REPO_AUDIT.md` | Existing Zorvi stack audit; must be produced first |
| `TECH_STACK.md` | Technology decisions and integration rules |
| `DESIGN_SCHEMA.md` | Canonical editable design document |
| `AI_PIPELINE.md` | AI generation pipeline |
| `AI_PROMPTS.md` | Prompt contracts and guardrails |
| `LAYOUT_ENGINE.md` | Deterministic layout/constraint system |
| `BRAND_ENGINE.md` | Brand IQ and visual governance |
| `CANVAS_EDITOR.md` | Editable editor requirements |
| `ASSET_PIPELINE.md` | Image/logo/icon/font asset lifecycle |
| `RENDER_EXPORT.md` | Preview and export architecture |
| `API_SPEC.md` | API/domain contracts |
| `DATA_MODEL.md` | Persistence model |
| `VALIDATION.md` | Validation and repair |
| `SECURITY.md` | Security and trust boundaries |
| `TESTING.md` | Test strategy |
| `OBSERVABILITY.md` | Logging, metrics, tracing |
| `IMPLEMENTATION_PLAN.md` | Incremental build plan |
| `ACCEPTANCE_CRITERIA.md` | Final acceptance checklist |

## Source of truth hierarchy

1. Existing Zorvi repository conventions
2. Product requirements
3. Design schema
4. Domain contracts
5. Implementation details

If an existing Zorvi pattern conflicts with a proposed implementation detail, preserve the established Zorvi pattern unless the product requirement explicitly requires change.
