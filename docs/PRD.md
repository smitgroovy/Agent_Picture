# Product Requirements Document — Zorvi Creative Studio

## 1. Problem

AI marketing tools frequently produce attractive but flattened images. Once generated, users cannot reliably move text, replace images, edit typography, preserve logos, or enforce brand rules.

Zorvi needs a native creative-generation system where AI performs the creative reasoning while the resulting design remains structurally editable.

## 2. Goal

Generate production-quality marketing creatives as editable design documents.

## 3. Primary users

- marketing teams
- agencies
- brand managers
- founders
- social media managers
- Zorvi campaign users

## 4. Initial platforms

Support at least:

- LinkedIn square
- LinkedIn portrait
- Instagram square
- Instagram portrait
- generic custom dimensions

Platform presets must be configuration-driven.

## 5. Core workflow

1. User selects campaign/content.
2. User selects platform/format.
3. Zorvi loads Brand IQ.
4. Creative planner analyzes objective and content.
5. Planner creates composition strategy.
6. Image generator creates visual assets where needed.
7. Design compiler creates editable objects.
8. Layout engine validates geometry.
9. Repair engine resolves violations.
10. Canvas opens with editable result.
11. User edits manually.
12. User saves version.
13. User approves.
14. Creative is exported/published using existing Zorvi workflows.

## 6. Three visible design layers

Users should see:

- Background
- Content
- Brand

Internally, each layer contains independently editable objects.

Example:

Background:
- AI hero image
- gradient
- decorative shape

Content:
- headline
- subheadline
- body
- statistic
- CTA
- icon

Brand:
- logo
- brand mark

## 7. Non-goals for V1

- full Canva replacement
- arbitrary vector illustration editing
- advanced video timeline
- collaborative multiplayer editing
- unrestricted plugin marketplace
- custom font marketplace

## 8. Functional requirements

### FR-01 Generation

Given a valid brief and brand context, generate an editable design document.

### FR-02 Editable text

All generated marketing text must be editable.

### FR-03 Editable image

Background/hero images must be replaceable and crop-able.

### FR-04 Brand logo

Use stored brand logo assets.

### FR-05 Brand typography

Use approved brand fonts and weights.

### FR-06 Brand colors

Use approved colors unless the user explicitly selects an allowed exception.

### FR-07 Positioning

Every unlocked element can be moved.

### FR-08 Transform

Elements support resize and rotation where applicable.

### FR-09 Layers

Objects support z-order and layer grouping.

### FR-10 Collision prevention

The system must detect invalid overlaps.

### FR-11 Text overflow

Text must not silently overflow its bounding box.

### FR-12 Safe areas

Platform and brand safe zones must be enforced.

### FR-13 Versions

Every meaningful save creates a recoverable design version.

### FR-14 Export

Export must visually match the editor.

### FR-15 Failure recovery

Failed AI generation must not corrupt the user's existing design.

## 9. Quality requirements

Generated designs must be:

- readable
- brand-consistent
- non-overlapping
- correctly sized
- exportable
- editable
- deterministic after compilation

## 10. Product metrics

Track:

- generation success rate
- generation time
- validation failure rate
- auto-repair rate
- manual edit rate
- regeneration rate
- export success rate
- publish success rate
- designs approved without manual edits
- average number of edits
- asset generation cost
