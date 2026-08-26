# Technology Strategy

## Rule: extend Zorvi, do not fork Zorvi

The exact Zorvi stack must be discovered from the repository.

The feature should reuse:

- existing frontend framework
- existing backend framework
- existing database
- existing authentication
- existing storage
- existing queues
- existing AI abstraction
- existing design system
- existing deployment

## New technology policy

Only introduce a new dependency when:

1. the repository does not already contain an equivalent,
2. the dependency materially reduces implementation complexity,
3. it has acceptable maintenance/security characteristics,
4. it does not force architectural duplication.

## Canvas

Preferred candidate for a structured object canvas:

- Fabric.js

Alternative:

- Konva.js

Do not install both.

The final choice must be based on the existing Zorvi editor architecture and the requirements in `CANVAS_EDITOR.md`.

## Image generation

Use the existing AI provider abstraction.

OpenAI image generation must be server-side and configuration-driven.

The current OpenAI API pricing documentation lists `gpt-image-2` as an image-generation model. Keep the model ID in environment/configuration so it can be changed without code rewrites.

## Image processing

Prefer the existing image service.

If none exists, Sharp is the preferred Node-compatible image processing candidate for:

- dimensions
- thumbnails
- format conversion
- metadata
- preprocessing

## Persistence

Use the existing Zorvi database/ORM.

Do not introduce a second database.

## Queue

Use the existing queue system.

If no job system exists, add the smallest production-grade queue already compatible with the current runtime.

## State

Use the existing application state system.

Do not create a second global state architecture only for the editor.

## Storage

Use existing Zorvi object storage/CDN.

AI-generated assets must have ownership and lifecycle metadata.
