# Call Centre + WhatsApp — Technical Architecture

## Architecture decision
Standalone React + TypeScript web application with Supabase Auth/PostgreSQL. Use Edge Functions or a dedicated server runtime for webhook validation and provider API calls. Dedicated database and deployment.

## Application modules
Teams and agent presence; contacts; shared inbox; assignment and queues; WhatsApp messaging; call logs; follow-ups; supervisor analytics; audit.

## Core data domains
Organisations, memberships/roles, teams, agent_presence, contacts, conversations, conversation_participants, messages, assignments, tags, call_logs, follow_ups, provider_events, and audit_events.

## Key rules
- Provider webhooks are signature-verified, idempotent, and processed server-side.
- Keep provider message IDs and delivery states to prevent duplicate processing.
- Secrets and access tokens must never enter browser bundles or Git.
- Enforce contact/conversation access by organisation and team role.
- Capture consent and opt-out status; define retention and deletion policies before launch.
- Real-time inbox updates must not bypass row-level permissions.

## Integrations
Select an approved WhatsApp Business Platform provider before implementation. Telephony is a separate adapter; MVP call logs can be manual until a provider is selected.

## Quality gates
Test webhook signature failures, duplicate/out-of-order events, message delivery states, opt-out handling, assignment races, access boundaries, and provider outages.
