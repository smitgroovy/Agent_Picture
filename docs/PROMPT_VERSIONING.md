# Prompt Versioning

## Requirement

Prompts are production code and must be versioned.

Each generation stores:

- plannerPromptVersion
- designPromptVersion
- imagePromptVersion
- model
- provider
- generation configuration

## Why

Allows:

- reproducibility
- regression analysis
- rollback
- A/B testing
- quality comparison

## Prompt changes

A prompt change must have:

- version
- change summary
- expected impact
- evaluation cases

## Evaluation

Do not ship a major prompt change without running the creative evaluation suite.
