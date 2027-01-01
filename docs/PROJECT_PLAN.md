# Call Centre + WhatsApp — Project Plan

## Goal
A standalone customer communications workspace for teams handling calls, WhatsApp conversations, and follow-ups.

## Users
Support and sales agents, supervisors, and administrators.

## MVP
- Secure authentication, teams, roles, and agent availability.
- Contact directory with customer history and notes.
- Shared inbox with assignment, tags, priority, and status.
- WhatsApp Business Platform integration through an approved provider and secure webhooks.
- Call activity logs, outcomes, and follow-up reminders.
- Supervisor queue view and basic response/activity metrics.
- Audit trail for assignment and status changes.

## Later
Cloud telephony/CTI, lawful call recording, IVR, quality assurance, automation, CRM integrations, and workforce analytics.

## Milestones
1. Confirm provider, WhatsApp approval, consent, and telephony requirements.
2. Data model, architecture, permissions, and webhook security.
3. Authentication, teams, contacts, and history.
4. Shared inbox, assignment, and WhatsApp messaging.
5. Call logging, reminders, dashboards, and reports.
6. Security/load tests, provider verification, pilot, and release.

## Acceptance
Agents securely manage assigned conversations, send and receive approved WhatsApp messages, and record calls/follow-ups; supervisors can monitor queue activity.

## Risks
WhatsApp approval and template rules, provider pricing, webhook reliability, telephony choice, consent, retention, and privacy compliance. Never store provider secrets in browser code or Git.
