# Observability

## Generation events

Track:

- generation_started
- plan_created
- schema_rejected
- asset_generation_started
- asset_generation_completed
- layout_validation_failed
- auto_repair_completed
- design_ready
- design_saved
- export_started
- export_completed
- publish_started
- publish_completed

## Metrics

- generation latency
- image generation latency
- validation failure rate
- repair rate
- export latency
- error rate
- provider failure rate
- estimated AI cost
- asset count per design

## Correlation

Every generation should have a correlation/generation ID.

Pass it through:

- API
- queue
- AI provider
- asset service
- validation
- persistence
- export

## Logs

Logs should be structured.

Avoid sensitive payloads.

## Alerts

Alert on:

- sustained generation failures
- high export failures
- provider outage
- queue backlog
- abnormal AI cost
