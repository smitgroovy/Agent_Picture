# Zorvi Creative Studio — Claude Code Master Instructions

## Mission

Build a production-grade, Canva-like AI Creative Studio as a native capability inside the existing Zorvi application.

The feature must generate professional social/marketing creatives while preserving **full editability**. AI must never flatten the complete design into one image.

The system must work as:

User brief → campaign/content context → Brand IQ → AI creative plan → AI visual assets → structured design document → deterministic layout validation → editable canvas → human editing → approval → export/publish.

## Non-negotiable principles

1. **Integrate into the existing Zorvi codebase.**
2. Before changing code, inspect the repository and identify the existing frontend, backend, database, auth, storage, queues, AI abstraction, design system, testing, and deployment patterns.
3. Reuse existing Zorvi technologies whenever they already solve the problem.
4. Do not introduce a second framework, duplicate auth, duplicate database layer, or parallel architecture.
5. Do not guess the existing stack. Verify it from the repository.
6. Add the smallest number of new dependencies necessary.
7. AI generates plans/specifications and visual assets; application code owns deterministic layout, rendering, validation, persistence, and permissions.
8. Text, logos, icons, shapes, statistics, CTAs, and UI-like components must remain editable objects.
9. Brand assets must come from trusted Zorvi/brand storage, never be recreated by image generation.
10. Never allow generated text or logos to be baked into the background unless explicitly requested as an artistic background element.
11. Every generated design must pass schema validation, geometry validation, brand validation, and render validation before being marked complete.
12. Every important behavior must have automated tests.
13. Preserve existing Zorvi behavior. No unrelated refactors.
14. Do not expose secrets in client code or logs.
15. Treat user-provided content and generated asset metadata as untrusted input.

## First task: repository reconnaissance

Before implementation, inspect:

- package manager and workspace structure
- frontend framework
- backend/API architecture
- database and ORM
- authentication/authorization
- file/object storage
- background jobs/queues
- existing AI provider abstraction
- existing OpenAI integration
- existing image generation integration
- existing brand/Brand IQ models
- existing content/campaign models
- existing editor/canvas components
- existing export/rendering utilities
- existing analytics/observability
- existing test framework
- deployment/runtime constraints

Create a short implementation note in `docs/creative-studio/REPO_AUDIT.md` before major implementation.

## Architectural boundary

Use these conceptual modules:

- `creative-planner`
- `design-schema`
- `asset-orchestrator`
- `layout-engine`
- `brand-engine`
- `canvas-editor`
- `render-export`
- `creative-validation`
- `creative-persistence`

Names must be adapted to the existing Zorvi conventions.

## AI boundary

The AI layer returns structured data. It must not directly mutate database rows or canvas state.

Recommended flow:

1. collect trusted context
2. generate content/design intent
3. produce strict structured design specification
4. validate specification
5. generate/retrieve visual assets
6. run layout solver
7. validate
8. materialize canvas objects
9. persist version
10. render preview
11. expose editable result

## Model policy

Use the project's existing AI provider abstraction if one exists.

For OpenAI image generation, use a configurable model ID rather than hardcoding a model throughout the codebase. The current OpenAI API lists `gpt-image-2` among its image-generation models, but model selection must remain configuration-driven.

## Implementation behavior

Claude must work in small, verifiable increments:

1. inspect
2. plan
3. implement one vertical slice
4. run typecheck/lint/tests
5. inspect generated output
6. fix
7. continue

Never implement the whole feature blindly in one pass.

## Definition of done

The feature is complete only when:

- AI can generate a design document
- design contains independent editable objects
- background image is separate from text
- real brand logo is used
- brand fonts/colors are enforced
- objects can be moved/resized/rotated
- layers can be reordered
- text can be edited
- images can be replaced/cropped
- overlap is detected and repaired
- text overflow is detected and repaired
- brand violations are detected
- design versions can be saved/restored
- export produces accurate output
- permissions follow existing Zorvi rules
- generation failures are recoverable
- tests cover critical geometry and validation logic

Read the remaining files in `docs/creative-studio/` before implementation.
