import { neon } from "@neondatabase/serverless";
import { createRemoteJWKSet, jwtVerify } from "jose";
const jwksUrl=process.env.NEON_AUTH_JWKS_URL,issuer=process.env.NEON_AUTH_ISSUER,databaseUrl=process.env.DATABASE_URL;
const jwks=jwksUrl?createRemoteJWKSet(new URL(jwksUrl)):null;
const allowed=["open","pending","resolved","closed"];
export default async function handler(req:any,res:any){
 res.setHeader("Cache-Control","no-store");
 if(req.method!=="POST"){res.setHeader("Allow","POST");return res.status(405).json({error:"Method not allowed."});}
 const h=req.headers.authorization,token=typeof h==="string"&&h.startsWith("Bearer ")?h.slice(7):"";
 if(!token)return res.status(401).json({error:"Authentication required."});
 if(!jwks||!issuer||!databaseUrl)return res.status(503).json({error:"Service is not configured."});
 let userId:string;try{const v=await jwtVerify(token,jwks,{issuer});if(typeof v.payload.sub!=="string"||!v.payload.sub)throw 0;userId=v.payload.sub;}catch{return res.status(401).json({error:"Session is invalid or expired."});}
 const id=typeof req.body?.conversation_id==="string"?req.body.conversation_id:"",status=typeof req.body?.status==="string"?req.body.status:"";
 if(!/^[0-9a-f-]{36}$/i.test(id)||!allowed.includes(status))return res.status(400).json({error:"Choose a valid conversation and status."});
 try{
  const selectedWorkspaceId=typeof request.headers["x-workspace-id"]==="string"?request.headers["x-workspace-id"]:"";if(!selectedWorkspaceId)return res.status(400).json({error:"Select an active workspace."});
  const sql=neon(databaseUrl),m=await sql`SELECT organisation_id,role FROM public.memberships WHERE auth_user_id=${userId} AND organisation_id=${selectedWorkspaceId} LIMIT 2`;
  if(m.length!==1)return res.status(m.length?409:403).json({error:m.length?"Select an organisation before updating conversations.":"Organisation membership required."});
  if(!["owner","supervisor","agent"].includes(m[0].role))return res.status(403).json({error:"Your role cannot update conversations."});
  const rows=await sql`WITH target AS (SELECT id,status FROM public.conversations WHERE id=${id} AND organisation_id=${m[0].organisation_id} AND (${m[0].role} IN ('owner','supervisor') OR assigned_to IS NULL OR assigned_to=${userId}) FOR UPDATE), changed AS (UPDATE public.conversations c SET status=${status} FROM target t WHERE c.id=t.id AND t.status<>${status} AND (t.status<>'closed' OR ${m[0].role} IN ('owner','supervisor')) RETURNING c.id,c.channel,c.status,c.priority,c.assigned_to) SELECT * FROM changed`;
  if(!rows.length){const found=await sql`SELECT status FROM public.conversations WHERE id=${id} AND organisation_id=${m[0].organisation_id} AND (${m[0].role} IN ('owner','supervisor') OR assigned_to IS NULL OR assigned_to=${userId})`;if(!found.length)return res.status(404).json({error:"Conversation not found in your queue."});if(found[0].status===status)return res.status(200).json({conversation:{id,status},unchanged:true});return res.status(409).json({error:"Only a supervisor or owner can reopen or change a closed conversation."});}
  return res.status(200).json({conversation:rows[0]});
 }catch{return res.status(503).json({error:"Conversation status could not be updated. Please try again."});}
}