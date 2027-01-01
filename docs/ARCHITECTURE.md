# Call Centre + WhatsApp — Technical Architecture

## Architecture decision
Standalone React + TypeScript web application with Neon-hosted PostgreSQL and server-side API routes/functions for webhook validation and provider API calls. Deploy independently on Vercel. Neon provides persistent relational data; it does not provide WhatsApp, telephony, authentication, or real-time application services by itself.

## Platform boundaries
- Database: one dedicated Neon project/database for Call Centre + WhatsApp; use pooled connections for serverless workloads.
- Backend: server-side functions for provider webhooks, signature verification, message dispatch, and privileged operations.
- Authentication: provider and session strategy remain an explicit implementation decision; agent/team access is checked server-side.
- Real-time updates: select a managed realtime/pub-sub mechanism during implementation; do not assume Neon alone supplies live inbox updates.
- Hosting/source: dedicated Vercel project and this GitHub repository.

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
- Real-time inbox updates must not bypass authorisation checks.

## Integrations
Select an approved WhatsApp Business Platform provider before implementation. Telephony is a separate adapter; MVP call logs can be manual until a provider is selected.

## Quality gates
Test webhook signature failures, duplicate/out-of-order events, message delivery states, opt-out handling, assignment races, access boundaries, and provider outages.
