# Canvas Editor

## Objective

Provide Canva-like manipulation while keeping the design document as the source of truth.

## Required interactions

- select
- drag
- resize
- rotate
- delete
- duplicate
- reorder
- lock/unlock
- hide/show
- group/ungroup where supported
- crop image
- edit text
- undo
- redo
- keyboard shortcuts
- zoom
- pan

## Editor structure

```text
Creative Studio
├── top toolbar
├── left asset panel
├── canvas
├── right properties panel
└── layers panel
```

## Selection

Selected objects must show:

- bounding box
- handles
- rotation control
- object name/type

## Text editing

Text should be editable in place.

Properties:

- font
- weight
- size
- line height
- letter spacing
- color
- alignment
- case

## Image editing

Support:

- replace
- crop
- focal point
- fit/fill

## Layers

User-facing groups:

- Background
- Content
- Brand

Internally each object remains independently addressable.

## Persistence

Do not save every pointer movement as a database transaction.

Use local/editor state during interaction and debounce persistence.

## Undo/redo

Use a command/history model or equivalent deterministic state snapshots.

## Performance

The editor must remain responsive for normal marketing creatives with dozens of objects.

Avoid unnecessary React/UI rerenders when dragging canvas objects.

## Source of truth

Canonical DesignDocument is the source of truth.

Fabric/Konva scene state is a rendering/editing representation.
