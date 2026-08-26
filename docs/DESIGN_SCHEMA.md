# Canonical Design Schema

## Objective

A design is a structured document, not a flattened image.

## Top-level document

```text
DesignDocument
├── schemaVersion
├── id
├── canvas
├── brandSnapshot
├── layers
├── elements
├── metadata
└── generation
```

## Canvas

```text
canvas:
  width
  height
  background
  platform
  safeAreas[]
```

## Element

Every element requires:

```text
id
type
layer
x
y
width
height
rotation
opacity
zIndex
visible
locked
```

## Supported V1 element types

- text
- image
- shape
- icon
- logo

## Text

```text
content
fontFamily
fontWeight
fontSize
lineHeight
letterSpacing
color
alignment
verticalAlignment
maxLines
```

## Image

```text
assetId
fit
crop
focalPoint
borderRadius
filters
```

## Shape

```text
shapeType
fill
stroke
strokeWidth
radius
```

## Logo

```text
assetId
variant
clearSpace
```

## Design invariants

1. IDs are unique.
2. All coordinates are finite.
3. Width and height are positive.
4. zIndex is deterministic.
5. referenced assets must exist.
6. approved brand assets must be referenced by ID.
7. font family must be approved.
8. colors must be validated against brand policy.
9. text must fit or be repairable.
10. no forbidden element type can be introduced by model output.

## Versioning

Schema changes require `schemaVersion`.

Old documents must either remain readable or have an explicit migration.

## Serialization

The canonical document must be JSON serializable and deterministic.

Do not persist raw Fabric.js internal objects as the primary source of truth.
