# Data Model

Use existing Zorvi database conventions and names.

## CreativeDesign

Fields conceptually:

- id
- workspaceId
- campaignId
- contentId
- brandId
- platform
- canvasWidth
- canvasHeight
- schemaVersion
- documentJson
- status
- createdBy
- createdAt
- updatedAt

## CreativeVersion

- id
- designId
- versionNumber
- documentJson
- createdBy
- createdAt
- changeSummary

## CreativeAsset

- id
- workspaceId
- sourceType
- provider
- storageKey
- mimeType
- width
- height
- checksum
- metadata
- createdAt

## GenerationJob

- id
- designId
- status
- model
- promptVersion
- inputMetadata
- outputMetadata
- errorCode
- createdAt
- completedAt

## ValidationResult

- id
- designId
- schemaValid
- geometryValid
- brandValid
- renderValid
- violationsJson
- createdAt

## Persistence principles

- workspace isolation
- version recovery
- immutable generation records
- safe migrations
- no secrets in JSON documents
