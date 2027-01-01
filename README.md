# Relay — Call Centre & WhatsApp

A multi-tenant customer-support workspace for contact records, conversations, agent assignment, conversation lifecycle and WhatsApp messaging through the Meta WhatsApp Cloud API.

## Current capabilities
- Neon Auth sign-in with server-side JWT verification.
- Tenant-scoped contacts and conversations.
- Conversation assignment with role and workspace checks.
- Agent, supervisor and owner permissions for conversation actions.
- Agents can work on unassigned or self-assigned conversations; supervisors/owners can close conversations.
- Outbound WhatsApp message composer and Meta Graph API adapter.
- Outbound send checks channel, assignment, customer opt-in/no-contact state and user permissions.
- Message attempts are recorded with sending, sent or failed status.

## Outbound messaging flow
An authorised agent selects an eligible WhatsApp conversation, writes a message and sends it through the configured Meta Cloud API connection. The server records the provider attempt/result. A message must not be represented as delivered merely because it was submitted; delivery receipts require the future webhook workflow.

## Roles and security
Protected APIs verify Neon Auth JWTs against the project's JWKS and scope contacts/conversations to the user's organisation. Role and assignment checks are enforced server-side. Multiple organisation memberships currently fail closed pending an explicit selector.

## Technology
React, TypeScript, Vite, serverless TypeScript API routes, Neon Postgres, Neon Auth and Meta WhatsApp Cloud API.

## Local development
Requirements: Node.js 22+ and npm.

```bash
git clone https://github.com/juanix1/call-centre-whatsapp.git
cd call-centre-whatsapp
npm install
npm run dev
npm run build
```

## Environment variables
- `VITE_NEON_AUTH_URL` — browser-facing Neon Auth endpoint.
- `DATABASE_URL` — server-only Neon Postgres connection string.
- `NEON_AUTH_JWKS_URL` — token verification JWKS URL.
- `NEON_AUTH_ISSUER` — expected JWT issuer.
- `WHATSAPP_GRAPH_API_VERSION` — Meta Graph API version.
- `WHATSAPP_PHONE_NUMBER_ID` — WhatsApp Business phone number ID.
- `WHATSAPP_ACCESS_TOKEN` — server-side Meta access token.

Use real credentials only in a secure local environment/hosting secret store. Never commit tokens or expose them as Vite variables. Provider credentials and a live send test are required before real messaging can work.

## API overview
- `POST /api/create-record` — create supported contact/conversation records.
- `POST /api/assign-conversation` — assign a conversation to an eligible agent.
- `POST /api/update-conversation-status` — update conversation lifecycle state.
- `POST /api/send-whatsapp` — send an outbound WhatsApp message through Meta.

All protected routes require a valid bearer token and enforce tenant, role and assignment rules.

## Verification and limitations
The development branch has passed build checks. This does not prove live Meta delivery or authenticated end-to-end behaviour. Inbound webhook handling, delivery-status updates and live provider credential verification remain outstanding.

## Planned work
- Inbound webhook with Meta signature validation.
- Delivery/read/failure webhook processing and status reconciliation.
- Per-tenant WhatsApp connection mapping and credential management.
- Conversation search, reporting, service-level metrics and richer agent tools.
- Explicit organisation selector and automated cross-tenant/security tests.
- Live provider and browser workflow tests.

## Project status
Active development on `development`. WhatsApp provider integration code exists, but no live credential-backed delivery is claimed.

## Workspace selection and automated checks

After sign-in, the application loads the user's workspace memberships and displays a workspace selector with each workspace name and role. Protected interface requests send the active workspace in the `x-workspace-id` header. Protected API handlers verify the bearer token, require exactly one membership matching the selected workspace, and use the verified membership scope for tenant-owned data operations. Missing or non-member workspace selections fail closed.

GitHub Actions runs on pushes to `development` and pull requests targeting `development`. It runs the workspace security regression checks, the TypeScript/Vite production build, and a local built-application HTTP smoke test. These automated checks do not replace authenticated end-to-end tests against a live Neon database.
