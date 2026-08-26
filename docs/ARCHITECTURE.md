# Architecture

## Principle

Separate **creative intelligence** from **deterministic rendering**.

```text
User
  ↓
Zorvi Campaign / Content
  ↓
Brand IQ
  ↓
Creative Planner
  ↓
Design Specification
  ↓
Schema Validator
  ↓
Asset Orchestrator
  ↓
Layout Engine
  ↓
Validation + Auto Repair
  ↓
Canvas Scene
  ↓
Editable Editor
  ↓
Version Store
  ↓
Render / Export / Publish
```

## Logical components

### 1. Creative Planner

Responsible for:

- creative concept
- hierarchy
- composition
- content placement
- visual direction
- asset requirements

Not responsible for pixel-perfect collision resolution.

### 2. Design Compiler

Converts AI output into the canonical design schema.

### 3. Asset Orchestrator

Responsible for:

- requesting image generation
- retrieving brand assets
- validating file types
- deduplicating assets
- tracking generation status

### 4. Layout Engine

Responsible for:

- bounding boxes
- safe zones
- spacing
- collision detection
- text-fit calculations
- alignment
- snapping
- auto-repair

### 5. Canvas Editor

Responsible for user interaction.

### 6. Validator

Runs independent checks before a design is considered valid.

### 7. Persistence

Stores:

- design documents
- versions
- assets
- generation jobs
- validation results

## Trust boundary

```text
UNTRUSTED
User input
External assets
Generated text
Generated image metadata
      ↓
Validation / sanitization
      ↓
TRUSTED DOMAIN MODEL
      ↓
Renderer / persistence
```

## Architecture rule

Do not allow an LLM response to directly execute arbitrary application code.

The LLM can propose a design document. Application code decides whether that document is valid.
