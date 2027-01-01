-- Initial domain schema. Applied only to the isolated development branch.
CREATE TABLE organizations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (length(trim(name)) > 0),
  slug text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE organization_members (
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id text NOT NULL,
  role text NOT NULL CHECK (role IN ('owner','admin','manager','staff','viewer')),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('invited','active','suspended')),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (organization_id,user_id)
);
CREATE TABLE audit_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  actor_user_id text,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id uuid,
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX audit_events_org_created_idx ON audit_events(organization_id,created_at DESC);

CREATE TABLE agent_teams (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid NOT NULL REFERENCES organizations(id), name text NOT NULL);
CREATE TABLE agents (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid NOT NULL REFERENCES organizations(id), user_id text NOT NULL, team_id uuid REFERENCES agent_teams(id), display_name text NOT NULL, status text NOT NULL DEFAULT 'offline' CHECK(status IN ('offline','available','busy','break')), UNIQUE(organization_id,user_id));
CREATE TABLE service_queues (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid NOT NULL REFERENCES organizations(id), name text NOT NULL, channel text NOT NULL CHECK(channel IN ('whatsapp','voice','email','web')));
CREATE TABLE contacts (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid NOT NULL REFERENCES organizations(id), display_name text NOT NULL, phone text, email text, external_reference text);
CREATE TABLE conversations (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid NOT NULL REFERENCES organizations(id), contact_id uuid NOT NULL REFERENCES contacts(id), queue_id uuid REFERENCES service_queues(id), assigned_agent_id uuid REFERENCES agents(id), channel text NOT NULL CHECK(channel IN ('whatsapp','voice','email','web')), status text NOT NULL DEFAULT 'open' CHECK(status IN ('open','pending','resolved','closed')), subject text, created_at timestamptz NOT NULL DEFAULT now(), closed_at timestamptz);
CREATE TABLE conversation_messages (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), conversation_id uuid NOT NULL REFERENCES conversations(id) ON DELETE CASCADE, direction text NOT NULL CHECK(direction IN ('inbound','outbound')), body text, provider_message_id text, delivery_status text NOT NULL DEFAULT 'received', sent_at timestamptz NOT NULL DEFAULT now());
CREATE UNIQUE INDEX conversation_provider_message_idx ON conversation_messages(provider_message_id) WHERE provider_message_id IS NOT NULL;
CREATE TABLE call_logs (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid NOT NULL REFERENCES organizations(id), contact_id uuid REFERENCES contacts(id), agent_id uuid REFERENCES agents(id), direction text NOT NULL CHECK(direction IN ('inbound','outbound')), started_at timestamptz NOT NULL, ended_at timestamptz, outcome text, recording_object_key text);
CREATE TABLE follow_ups (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid NOT NULL REFERENCES organizations(id), conversation_id uuid REFERENCES conversations(id), contact_id uuid NOT NULL REFERENCES contacts(id), assigned_agent_id uuid REFERENCES agents(id), due_at timestamptz NOT NULL, status text NOT NULL DEFAULT 'open' CHECK(status IN ('open','done','cancelled')), note text);
