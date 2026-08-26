# Repository Audit

## Purpose

This file must be completed by Claude before implementation.

Do not invent values.

## Audit checklist

### Frontend

- Framework:
- Version:
- Package manager:
- UI library:
- Styling:
- State management:
- Existing canvas/editor:
- Existing drag/drop library:

### Backend

- Runtime:
- Framework:
- API style:
- Validation:
- Background jobs:

### Database

- Database:
- ORM:
- Migration system:
- Existing campaign/content tables:
- Existing brand tables:

### Storage

- Object storage:
- CDN:
- Upload service:
- Image processing:

### AI

- Provider abstraction:
- OpenAI integration:
- Existing model configuration:
- Existing prompt system:
- Existing structured-output implementation:
- Existing image-generation implementation:

### Auth

- Authentication:
- Authorization:
- Workspace/organization model:

### Testing

- Unit:
- Integration:
- E2E:
- Visual regression:

### Deployment

- Hosting:
- Runtime:
- Worker infrastructure:
- Environment configuration:

## Required decision

After auditing, document:

1. what is reused
2. what is extended
3. what new dependency is required
4. why the dependency is necessary
5. what is explicitly not being introduced

## Important

Do not proceed with architecture changes until this audit is complete.
