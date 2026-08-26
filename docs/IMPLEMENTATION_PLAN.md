# Implementation Plan

## Phase 0 — Repository audit

- inspect existing Zorvi architecture
- complete `REPO_AUDIT.md`
- identify reusable components
- identify integration points
- confirm dependency strategy

## Phase 1 — Domain foundation

Build:

- DesignDocument schema
- validators
- migrations
- persistence
- versioning

Exit criteria:

- valid design can be stored and retrieved
- schema migration tests pass

## Phase 2 — Canvas

Build:

- canvas
- object selection
- text editing
- image manipulation
- layer panel
- undo/redo
- save/load

Exit criteria:

- manually created design can be edited and restored

## Phase 3 — Brand engine

Integrate:

- Brand IQ
- logos
- colors
- fonts
- strict validation

Exit criteria:

- generated/manual design cannot violate strict brand rules

## Phase 4 — Layout engine

Build:

- bounding boxes
- safe areas
- collision detection
- text fit
- snapping
- deterministic repair

Exit criteria:

- test suite covers geometry edge cases

## Phase 5 — AI planner

Build:

- creative planner
- design planner
- structured output
- prompt versions
- schema validation

Exit criteria:

- AI produces valid design documents without direct canvas mutation

## Phase 6 — Image generation

Build:

- provider adapter
- image prompt compiler
- asset job
- image storage
- retry/failure handling

Exit criteria:

- background/hero generated separately from editable content

## Phase 7 — Compiler

Convert:

AI design plan + assets + brand snapshot

into:

canonical DesignDocument

Exit criteria:

- complete AI-generated design opens in editor

## Phase 8 — Export

Build:

- shared scene compiler
- server export
- PNG/JPEG
- visual validation

## Phase 9 — Zorvi integration

Connect:

- campaigns
- content
- approval
- publishing
- analytics

## Phase 10 — Hardening

- security
- observability
- performance
- E2E
- AI evaluations
- cost controls

## Rule

Each phase must be merged only after tests and acceptance criteria for that phase pass.
