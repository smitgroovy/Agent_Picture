# AI Generation Pipeline

## Pipeline

```text
Brief
 ↓
Context Builder
 ↓
Creative Planner
 ↓
Design Planner
 ↓
Structured Output
 ↓
Schema Validation
 ↓
Asset Planning
 ↓
Image Generation / Asset Retrieval
 ↓
Design Compilation
 ↓
Layout Solver
 ↓
Validation
 ↓
Repair
 ↓
Final Design
```

## Context Builder

Collect only relevant trusted context:

- campaign
- content
- audience
- platform
- brand IQ
- previous approved creative patterns
- available assets

Do not send unnecessary private data to the model.

## Creative Planner

Decides:

- message hierarchy
- emotional tone
- visual concept
- composition
- focal point
- negative space
- visual density

## Design Planner

Produces object-level layout instructions.

It must specify:

- approximate zones
- hierarchy
- element relationships
- asset requirements
- typography intent

## Asset planner

For every visual:

- determine whether existing asset can be reused
- otherwise request generation
- define composition requirements
- explicitly prohibit baked typography/logos

## Compiler

Convert model output to canonical design schema.

Never trust model coordinates blindly.

## Layout solver

Normalize:

- positions
- dimensions
- spacing
- alignment
- safe zones
- text fit

## Validation

Run all checks from `VALIDATION.md`.

## Repair

Repairs should be deterministic where possible.

Examples:

- move element to nearest valid position
- reduce text size within allowed range
- increase text box
- shift lower-priority decorative element
- change crop focal point

If deterministic repair cannot satisfy constraints, request a new plan rather than silently degrading the design.

## Regeneration

Regeneration must create a new generation job/version and must not destroy the current approved version.
