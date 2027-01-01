# Development database inventory

**Environment:** Neon development branch `call-centre-whatsapp-dev`  
**Database:** `neondb`  
**Status:** Existing schema inspected; no schema changes made during this inventory.

## Existing application tables

- `audit_events`
- `call_logs`
- `contacts`
- `conversations`
- `follow_ups`
- `memberships`
- `messages`
- `organisations`
- `provider_events`
- `teams`

## Membership roles observed

`owner`, `supervisor`, `agent`.

## Verified conversation model details

- Conversations are organisation-scoped and reference a contact.
- Supported channels: `whatsapp`, `voice`, `email`, `web`.
- Supported statuses: `open`, `pending`, `resolved`, `closed`.
- Priority values: `low`, `normal`, `high`, `urgent`.
- `assigned_to` is currently stored as text; confirm the intended identity mapping before enforcing agent assignment.

## Baseline notes

- WhatsApp Business API connectivity, webhook signature validation, message delivery, and voice-provider integrations still require implementation.
- Managed Auth tables live in `neon_auth`; do not manually alter them.
- This is an observed baseline, not a migration. Make future changes additive and versioned.
