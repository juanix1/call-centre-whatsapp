# First operational implementation

Relay — live dashboard reads conversations and contacts; authorized users can add contacts. New contacts are opted out of WhatsApp marketing by default. Create endpoint: `POST /api/create-record` (contacts). Roles: owner, supervisor, agent.

## Shared security controls

- Browser requests carry the signed-in user's Neon Auth bearer token.
- Server routes verify the token signature and issuer against the project's Neon Auth JWKS.
- The server resolves the user's membership in the product's own Neon development database.
- Queries and inserts are scoped to that membership's organisation or workspace.
- Create routes enforce product-specific membership roles and validate submitted fields.
- Database credentials remain server-side; no database secret is sent to the browser.

## Verification status

SQL query shapes and insert column sets were checked against the existing development-branch PostgreSQL schemas with non-executing EXPLAIN statements. The newest frontend and API changes still require a successful Vercel preview build and authenticated browser testing before they can be called deployed or end-to-end verified.

## Next-stage operational endpoint

`POST /api/assign-conversation` assigns an open/pending conversation to the signed-in agent. Provider-backed WhatsApp send/receive, call-provider events and team membership validation remain separate work.

The new endpoint is committed on the development branch. It has not yet been deployed or browser-tested; the current verification is limited to schema inspection and non-executing SQL planning checks.

## Interface connection

The dashboard now includes an agent assignment form populated from the open conversation queue.

The form and API are committed to the development branch. The current deployment quota still prevents a fresh preview build, so this interface change has not yet been browser-tested.

## Additional safeguards

Agent inbox options and recent records are restricted to unassigned conversations or conversations assigned to the signed-in agent. Owners and supervisors can view the full queue.


## Membership ambiguity safeguard

The conversation assignment endpoint now rejects accounts with multiple organisation memberships instead of silently selecting the first organisation. An explicit organisation selector is still required across the product.


## Conversation lifecycle

`POST /api/update-conversation-status` lets authorised agents, supervisors and owners move conversations between open, pending, resolved and closed. Agents are restricted to unassigned or self-assigned conversations; only supervisors and owners can reopen/change a closed conversation. This API is not yet connected to the inbox UI or browser-tested.


## Agent conversation controls
- Added a tenant-scoped conversation queue with status selectors wired to the protected lifecycle endpoint.
- Agents can update only unassigned or self-assigned conversations; owner/supervisor permissions and closed-conversation restrictions remain enforced by the API.
- Multi-workspace accounts now require an explicit active-workspace selection; the UI persists the selected ID and protected APIs enforce membership and tenant scope on each request.
- No WhatsApp provider connection is claimed; Meta credentials, webhook verification and delivery callbacks remain outstanding.


## Build verification (1 January 2027)
- The current development-branch frontend completed its production build in an isolated Node 22 build sandbox.
- This confirms frontend compilation and bundling only; authenticated browser workflows, API runtime behaviour and provider integrations still require separate verification.
- The latest source is committed on `development`. A fresh Vercel preview deployment remains subject to the team's daily deployment quota; no new deployment is claimed here.


## WhatsApp Cloud API outbound adapter
- Added `POST /api/send-whatsapp` and a reply composer in the workspace.
- The route verifies the signed-in user, tenant membership, conversation scope and agent permissions. It refuses outbound messages unless the contact has explicitly opted in, has a valid international phone number and is not marked do-not-contact.
- Provider credentials are read only from server environment variables: `WHATSAPP_GRAPH_API_VERSION`, `WHATSAPP_PHONE_NUMBER_ID` and `WHATSAPP_ACCESS_TOKEN`. They have not been supplied/configured, so live sending is intentionally unavailable until the business connects a Meta WhatsApp Cloud API account.
- Provider acceptance is recorded as `sent`; this is not a delivered/read receipt. A signed Meta webhook for inbound messages and delivery-status updates, multi-tenant phone-number mapping, templates and media handling remain to be implemented.


## Latest development build verification (1 January 2027)
- After the WhatsApp reply composer and server API checks were added, `npm install --no-audit --no-fund` and `npm run build` passed in a Node 22 sandbox. The build runs TypeScript checking for serverless API source plus Vite production bundling. Live Meta credentials and delivery webhooks remain unconfigured.


## Organisation membership safety audit (1 January 2027)
- The operational record-creation endpoint now rejects ambiguous multi-organisation membership with HTTP 409 rather than silently choosing the first membership.
- Protected operational endpoints were reviewed for first-membership selection. The remaining `LIMIT 1` uses are limited to the workspace-creation existence guard and the `/api/me` membership-list response; neither is used to select an organisation for a business operation.
- Multi-workspace accounts now require an explicit active-workspace choice; protected requests are scoped to that selected workspace and the API verifies membership on every protected request.


## Final workspace and infrastructure verification — 2 January 2027

- Multi-workspace accounts now require an explicit active-workspace choice when more than one membership exists. The choice is persisted in browser storage, changing it updates the active selection, and protected interface requests send the selected workspace ID.
- Every protected API route is covered by the workspace-security test: bearer-token verification, selected-workspace header, membership validation, tenant-scoped lookup, and fail-closed handling unless exactly one membership matches.
- The development security/build workflow passed after the explicit selector change: security tests, production build, and runtime smoke test.
- The production Neon branch has its product migration applied and the public application tables verified. Production Neon Auth is provisioned, localhost origins are disabled, and the production Vercel origin is trusted.
- Production-only database and Neon Auth environment variables are saved in the matching Vercel project. This does not mean a new production deployment has occurred.
- Fresh Vercel deployments are currently blocked by the team's daily deployment API quota. The tested code remains on the `development` branch; production `main` has not been replaced.

- WhatsApp follow-up: the outbound Cloud API endpoint is present and the current Graph API version is configured, but Meta phone-number ID/access token and inbound/delivery webhooks remain outstanding.
