# Validation and Auto-Repair

## Validation stages

### 1. Schema validation

Check required fields and allowed enums.

### 2. Asset validation

Check all asset references.

### 3. Brand validation

Check:

- colors
- fonts
- logo
- clear-space

### 4. Geometry validation

Check:

- bounds
- overlap
- safe areas
- minimum dimensions

### 5. Typography validation

Check:

- overflow
- minimum readable size
- line count
- contrast

### 6. Render validation

Render a preview and verify critical output.

## Severity

### ERROR

Design cannot be exported/published.

### WARNING

Design can be exported but should be reviewed.

### INFO

Optimization suggestion.

## Auto-repair rules

Repairs must be:

- deterministic
- explainable
- logged
- reversible

Example:

```text
VIOLATION:
headline overlaps CTA

REPAIR:
move CTA downward 24px

RESULT:
valid
```

## Never repair

Do not silently:

- replace a logo
- change factual claims
- rewrite user-approved copy
- change brand identity
- remove important content

When such a change is required, request regeneration or user approval.
