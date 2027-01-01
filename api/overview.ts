import { neon } from "@neondatabase/serverless";
import { createRemoteJWKSet, jwtVerify } from "jose";

const jwksUrl = process.env.NEON_AUTH_JWKS_URL;
const issuer = process.env.NEON_AUTH_ISSUER;
const databaseUrl = process.env.DATABASE_URL;
const jwks = jwksUrl ? createRemoteJWKSet(new URL(jwksUrl)) : null;

export default async function handler(request: any, response: any) {
  response.setHeader("Cache-Control", "no-store");
  if (request.method !== "GET") {
    response.setHeader("Allow", "GET");
    return response.status(405).json({ error: "Method not allowed." });
  }
  const authorization = request.headers.authorization;
  const token = typeof authorization === "string" && authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  if (!token) return response.status(401).json({ error: "Authentication required." });
  if (!jwks || !issuer || !databaseUrl) return response.status(503).json({ error: "Overview is not configured." });
  let userId: string;
  try {
    const verified = await jwtVerify(token, jwks, { issuer });
    if (typeof verified.payload.sub !== "string" || !verified.payload.sub) return response.status(401).json({ error: "Invalid session identity." });
    userId = verified.payload.sub;
  } catch {
    return response.status(401).json({ error: "Session is invalid or expired." });
  }
  const selectedWorkspaceId = typeof request.headers["x-workspace-id"] === "string" ? request.headers["x-workspace-id"] : "";
  if (!selectedWorkspaceId) return response.status(400).json({ error: "Select an active workspace." });
  try {
    const sql = neon(databaseUrl);
    const memberships = await sql`SELECT organisation_id AS scope_id, role FROM public.memberships WHERE auth_user_id = ${userId} AND organisation_id = ${selectedWorkspaceId} LIMIT 2`;
    if (memberships.length !== 1) return response.status(memberships.length ? 409 : 403).json({ error: memberships.length ? "Select an organisation before viewing conversations." : "Workspace membership required." });
    const scopeId = memberships[0].scope_id;
    const canViewAll = ["owner", "supervisor"].includes(memberships[0].role);
    const [counts, recent] = await Promise.all([
      sql`SELECT COUNT(*) FILTER (WHERE status IN ('open','pending'))::int AS active, COUNT(*) FILTER (WHERE priority = 'urgent' AND status IN ('open','pending'))::int AS urgent, COUNT(*) FILTER (WHERE status = 'pending')::int AS pending FROM public.conversations WHERE organisation_id = ${scopeId} AND (${canViewAll} = true OR assigned_to IS NULL OR assigned_to = ${userId})`,
      sql`SELECT c.display_name, v.channel, v.priority, v.status, v.created_at FROM public.conversations v JOIN public.contacts c ON c.id = v.contact_id WHERE v.organisation_id = ${scopeId} AND (${canViewAll} = true OR v.assigned_to IS NULL OR v.assigned_to = ${userId}) ORDER BY v.created_at DESC LIMIT 6`
    ]);
        const conversationOptions = await sql`SELECT v.id, c.display_name, v.channel, v.status, v.priority FROM public.conversations v JOIN public.contacts c ON c.id = v.contact_id WHERE v.organisation_id = ${scopeId} AND v.status IN ('open','pending') AND (${canViewAll} = true OR v.assigned_to IS NULL OR v.assigned_to = ${userId}) ORDER BY CASE v.priority WHEN 'urgent' THEN 0 WHEN 'high' THEN 1 ELSE 2 END, v.created_at LIMIT 100`;
    return response.status(200).json({ metrics: [["Active conversations", String(counts[0].active), "Open and pending"], ["Urgent queue", String(counts[0].urgent), "Needs priority attention"], ["Pending replies", String(counts[0].pending), "Waiting for an agent response"]], records: recent.map((r:any)=>[r.display_name, r.channel, r.priority, r.status]) , conversations: conversationOptions});
  } catch {
    return response.status(503).json({ error: "Workspace overview could not be loaded." });
  }
}
