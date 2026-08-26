# Brand Engine

## Objective

Brand IQ becomes a hard constraint for AI-generated designs.

## Brand data

At minimum:

- logos
- logo variants
- colors
- typography
- font weights
- spacing tokens
- button styles
- icon styles
- imagery preferences
- visual do/don't rules

## Brand snapshot

Every generated design must store a snapshot of the brand rules used during generation.

This prevents future brand changes from silently changing historical designs.

## Typography

AI can select from approved typography options only.

For example:

```text
fontFamily: Plus Jakarta Sans
weights: 400, 500, 600, 700, 800
```

Do not let the model substitute another font unless the brand policy explicitly allows it.

## Colors

Support:

- primary
- secondary
- neutral
- semantic
- approved gradients

Reject arbitrary generated colors when strict brand mode is enabled.

## Logo

Logos must be loaded from trusted asset storage.

The image generator must never be used to recreate a logo.

## Brand validation

Check:

- font
- weight
- color
- logo variant
- logo clear-space
- minimum logo size
- contrast
- prohibited combinations

## Brand modes

Support:

- strict
- guided
- creative

Strict mode should reject violations.

Guided mode should auto-correct where safe.

Creative mode can permit limited variation configured by the workspace.
