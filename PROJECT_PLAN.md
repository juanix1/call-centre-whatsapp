# Call Centre + WhatsApp — Project Plan

## Product goal
A customer communication workspace for teams handling calls, WhatsApp conversations, enquiries and follow-ups.

## Target customers
Customer support teams, sales teams, service businesses and organisations with shared customer communications.

## MVP scope
- Agent accounts, teams and role permissions
- Shared inbox and conversation assignment
- Contact profiles and interaction history
- Conversation status, tags, notes and follow-up reminders
- Call logs and manually recorded call outcomes
- Basic team activity and response reporting

## Integration boundary
WhatsApp messaging and telephony require approved provider accounts, credentials, webhooks and compliance review. Build provider adapters; do not assume access to personal WhatsApp accounts or unrestricted calling APIs.

## Later releases
- Official WhatsApp Business Platform integration
- Supported telephony/VoIP integration
- Queue routing, service-level metrics and automation

## Key design requirements
Clear ownership of conversations, audit history, secure handling of customer data, consent/opt-out controls and resilient webhook processing.

## Milestones
1. Validate agent workflows and provider requirements
2. Design conversations, contacts, events and integration architecture
3. Build agent workspace and shared inbox
4. Implement provider integration and reporting
5. Test messaging/call workflows and prepare launch

## Decisions to validate
WhatsApp provider, telephony provider, country coverage, message templates, retention rules and pricing model.

## Independence
Own repository, brand, database, deployment and commercial offering. No runtime dependency on the other products.
