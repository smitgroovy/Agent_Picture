# API and Domain Contracts

Adapt endpoint naming to existing Zorvi conventions.

## Create generation

`POST /creative/generations`

Input:

```text
workspaceId
campaignId
contentId
platform
canvasPreset
brief
brandId
```

Output:

```text
generationId
status
```

## Generation status

`GET /creative/generations/:id`

Returns:

- status
- progress
- errors
- designId
- asset IDs

## Get design

`GET /creative/designs/:id`

## Update design

`PATCH /creative/designs/:id`

Accept validated DesignDocument patches.

## Create version

`POST /creative/designs/:id/versions`

## Restore version

`POST /creative/designs/:id/versions/:versionId/restore`

## Validate

`POST /creative/designs/:id/validate`

Returns:

- valid
- violations
- warnings
- repairs

## Export

`POST /creative/designs/:id/export`

Input:

```text
format
quality
```

## Replace asset

`POST /creative/designs/:id/assets/replace`

## Publish

Publishing must reuse existing Zorvi publishing integrations.

## API requirements

All endpoints must:

- authenticate
- authorize workspace access
- validate input
- enforce ownership
- return safe errors
- emit observability events
