# Rendering and Export

## Objective

The exported image must visually match the editor.

## Render pipeline

```text
DesignDocument
 ↓
Asset resolver
 ↓
Font resolver
 ↓
Scene compiler
 ↓
Renderer
 ↓
Raster/vector output
 ↓
Post-render validation
 ↓
Storage
```

## Output formats

V1:

- PNG
- JPEG

Optional:

- WebP
- PDF

## Export dimensions

Use the exact document canvas dimensions.

Do not export based on browser viewport size.

## Fonts

Export must use the same font resources used in the editor.

Font loading must complete before rendering.

## Pixel correctness

Run a render smoke test for:

- position
- text
- font
- color
- image crop
- logo
- opacity
- z-index

## Export naming

Use deterministic server-generated IDs/names.

Do not expose internal database identifiers unnecessarily.

## Preview

Editor preview and export should share the same scene compilation logic whenever possible.

This avoids "looks correct in editor, wrong in export."
