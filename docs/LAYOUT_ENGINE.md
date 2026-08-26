# Layout Engine

## Objective

The layout engine is deterministic. It protects the design from bad AI geometry and user edits.

## Coordinate system

Use a consistent canvas coordinate system.

All internal calculations must use canvas coordinates.

UI zoom must never alter persisted coordinates.

## Bounding boxes

Every visible element has a computed bounding box.

For each pair of relevant elements:

```text
intersectionArea(A, B)
```

must be calculated.

## Collision classes

### Forbidden

- text over critical logo area
- object outside required canvas bounds
- CTA hidden behind another content element
- headline collision with mandatory image subject
- logo collision with another brand element

### Allowed

Some decorative elements may overlap images intentionally.

Each element should have collision metadata:

```text
collisionPolicy:
  forbidden
  allowed
  preferred
```

## Safe areas

Safe areas may include:

- platform margin
- logo clear-space
- headline region
- CTA region
- subject exclusion region

## Spacing

Default spacing must be design-token driven.

Avoid hardcoded arbitrary values throughout the code.

## Text fitting

Text fitting algorithm should consider:

- font family
- font weight
- font size
- line height
- letter spacing
- width
- max lines

Repair order:

1. adjust line wrapping
2. expand permitted text box
3. adjust spacing
4. reduce font size within minimum threshold
5. revise copy only if explicitly authorized
6. request regeneration

## Auto-layout

Support relationships such as:

- align-left
- align-center
- align-right
- distribute-vertical
- anchor-bottom
- anchor-right
- keep-within-safe-area

## Determinism

Given identical:

- design JSON
- canvas size
- fonts
- assets
- layout settings

the layout result should be deterministic.
