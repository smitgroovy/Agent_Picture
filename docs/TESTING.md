# Testing Strategy

## Testing pyramid

### Unit

Test:

- schema validation
- bounding boxes
- intersection
- safe zones
- typography fitting
- brand validation
- repair algorithms
- design migrations

### Integration

Test:

- generation job
- OpenAI provider adapter
- asset storage
- database persistence
- versioning
- export

### E2E

Test:

1. create design
2. generate
3. open editor
4. edit text
5. move image
6. reorder layer
7. save
8. restore
9. export

## Golden design tests

Maintain a small set of canonical designs.

For each:

- input brief
- brand snapshot
- design JSON
- expected validation result
- expected render characteristics

## Visual regression

Use image comparison where practical.

Allow controlled tolerance for raster differences.

## Failure tests

Test:

- model timeout
- malformed model output
- image-generation failure
- missing font
- missing asset
- storage failure
- export failure
- concurrent version save
- unauthorized design access

## AI evaluation

Create evaluation cases for:

- hierarchy quality
- brand compliance
- safe negative space
- no baked text
- valid object structure
- non-overlap
- correct platform size

AI evaluation must not replace deterministic validation.
