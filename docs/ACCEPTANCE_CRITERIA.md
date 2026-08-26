# Acceptance Criteria

## A. Generation

- [ ] User can select a supported format.
- [ ] System loads correct Brand IQ.
- [ ] System generates a creative plan.
- [ ] System generates visual assets separately.
- [ ] System produces an editable design document.

## B. Editability

- [ ] Headline is editable.
- [ ] Body copy is editable.
- [ ] CTA is editable.
- [ ] Statistics are editable.
- [ ] Image can be replaced.
- [ ] Image can be cropped.
- [ ] Logo can be moved unless locked.
- [ ] Objects can be resized.
- [ ] Objects can be rotated where supported.
- [ ] Layers can be reordered.

## C. Brand

- [ ] Correct logo asset is used.
- [ ] Approved font is used.
- [ ] Approved weights are used.
- [ ] Approved colors are enforced.
- [ ] Logo clear-space is respected.
- [ ] Brand snapshot is stored.

## D. Layout

- [ ] No forbidden overlap.
- [ ] Text does not overflow.
- [ ] Elements stay within canvas bounds.
- [ ] Safe areas are respected.
- [ ] Critical visual subjects are not hidden.
- [ ] Auto-repair is deterministic.

## E. Persistence

- [ ] Design saves.
- [ ] Version is created.
- [ ] Version can be restored.
- [ ] Failed generation does not overwrite current design.

## F. Export

- [ ] PNG export works.
- [ ] JPEG export works.
- [ ] Dimensions are exact.
- [ ] Fonts render correctly.
- [ ] Logo is correct.
- [ ] Editor and export visually match.

## G. Security

- [ ] Workspace authorization is enforced.
- [ ] AI keys never reach browser.
- [ ] Uploaded assets are validated.
- [ ] AI output is schema validated.
- [ ] External content cannot override system instructions.

## H. Quality

- [ ] Unit tests pass.
- [ ] Integration tests pass.
- [ ] E2E tests pass.
- [ ] Golden designs pass.
- [ ] No TypeScript/lint errors.
- [ ] No unrelated regressions.

## Final definition of done

The feature is not considered complete if the AI produces a beautiful screenshot but the important content is not independently editable.
