# Security

## Trust boundaries

Treat the following as untrusted:

- user prompts
- uploaded files
- OCR
- external content
- AI output
- generated asset metadata

## AI safety

AI output must never be treated as executable code.

Validate structured output against a strict schema.

## Prompt injection

Third-party text must not override:

- system rules
- brand rules
- application policies
- authorization

Keep external content clearly separated from instructions.

## Authorization

Every design, asset, version, and generation job must be scoped to the user's authorized workspace.

Never trust workspace IDs supplied by the client without authorization checks.

## Secrets

API keys remain server-side.

Never send:

- OpenAI keys
- storage secrets
- database credentials

to browser code.

## File uploads

Validate:

- MIME
- signature
- size
- dimensions
- decompression risk

## Image processing

Use isolated processing where required.

Do not execute uploaded files.

## Logging

Do not log:

- API keys
- private user content unnecessarily
- signed storage URLs
- authentication tokens

## Data retention

Temporary generated assets and failed jobs should follow a documented retention policy.
