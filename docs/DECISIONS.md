# Architecture Decision Records

## ADR-001 — Structured design instead of flattened image

Decision: AI-generated creatives are represented as structured editable documents.

Reason: Enables editing, versioning, brand enforcement, validation, and reliable export.

## ADR-002 — AI does not own pixel-level layout

Decision: LLM proposes layout intent; deterministic application code owns geometry.

Reason: LLM geometry is probabilistic and collision handling requires deterministic behavior.

## ADR-003 — Real logos are assets

Decision: Logos are retrieved from trusted brand storage.

Reason: Image models can distort brand marks.

## ADR-004 — Canonical schema is renderer-independent

Decision: Persist a domain-specific DesignDocument instead of raw canvas-library state.

Reason: Allows future renderer/editor changes without migrating every design.

## ADR-005 — Existing Zorvi infrastructure first

Decision: Reuse existing application infrastructure.

Reason: Avoid duplicated auth, storage, database, queues, monitoring, and AI provider abstractions.

## ADR-006 — Model IDs are configuration

Decision: AI model names are configuration values.

Reason: Provider models evolve; application architecture should not depend on one model ID.
