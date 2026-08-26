# Asset Pipeline

## Asset categories

- brand logo
- brand icon
- uploaded image
- AI-generated image
- stock/external image
- generated icon
- font

## Asset lifecycle

```text
requested
 ↓
generating/uploading
 ↓
processing
 ↓
validated
 ↓
available
 ↓
attached to design
 ↓
exported/published
```

## Metadata

Store:

- asset ID
- owner/workspace
- source
- MIME type
- dimensions
- size
- checksum
- createdAt
- provider
- generation job ID
- license/source metadata where applicable

## AI image rules

Generated images must be separate assets.

Do not store a design screenshot as the editable source.

## Image preprocessing

Generate:

- original
- editor preview
- thumbnail

Use existing Zorvi storage/CDN conventions.

## Security

Validate:

- MIME
- file signature
- size
- dimensions

Do not trust file extension alone.

## Deduplication

Use checksum/content identity where appropriate.

## Cleanup

Unused temporary AI assets should have a retention policy.

Never delete assets referenced by a published or restorable design.
