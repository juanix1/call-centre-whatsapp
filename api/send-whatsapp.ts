import { neon } from "@neondatabase/serverless";
import { createRemoteJWKSet, jwtVerify } from "jose";
const jwksUrl=process.env.NEON_AUTH_JWKS_URL,issuer=process.env.NEON_AUTH_ISSUER,databaseUrl=process.env.DATABASE_URL;
const jwks=jwksUrl?createRemoteJWKSet(new URL(jwksUrl)):null;
export default async function handler(req:any,res:any){
 res.setHeader("Cache-Control","no-store");
 if(req.method!=="POST"){res.setHeader("Allow","POST");return res.status(405).json({error:"Method not allowed."});}
 const h=req.headers.authorization,token=typeof h==="string"&&h.startsWith("Bearer ")?h.slice(7):"";
 if(!token)return res.status(401).json({error:"Authentication required."});
 if(!jwks||!issuer||!databaseUrl)return res.status(503).json({error:"Service is not configured."});
 let userId:string;try{const v=await jwtVerify(token,jwks,{issuer});if(typeof v.payload.sub!=="string"||!v.payload.sub)throw 0;userId=v.payload.sub;}catch{return res.status(401).json({error:"Session is invalid or expired."});}
 const id=typeof req.body?.conversation_id==="string"?req.body.conversation_id:"",body=typeof req.body?.body==="string"?req.body.body.trim():"";
 if(!/^[0-9a-f-]{36}$/i.test(id)||!body||body.length>4096)return res.status(400).json({error:"Choose a conversation and enter a message of up to 4,096 characters."});
 const version=process.env.WHATSAPP_GRAPH_API_VERSION,phoneNumberId=process.env.WHATSAPP_PHONE_NUMBER_ID,accessToken=process.env.WHATSAPP_ACCESS_TOKEN;
 if(!version||!/^v\d+\.\d+$/.test(version)||!phoneNumberId||!accessToken)return res.status(503).json({error:"WhatsApp Cloud API credentials are not configured for this workspace."});
 try{
  const selectedWorkspaceId=typeof request.headers["x-workspace-id"]==="string"?request.headers["x-workspace-id"]:"";if(!selectedWorkspaceId)return res.status(400).json({error:"Select an active workspace."});
  const sql=neon(databaseUrl),m=await sql`SELECT organisation_id,role FROM public.memberships WHERE auth_user_id=${userId} AND organisation_id=${selectedWorkspaceId} LIMIT 2`;
  if(m.length!==1)return res.status(m.length?409:403).json({error:m.length?"Select an organisation before sending messages.":"Organisation membership required."});
  if(!["owner","supervisor","agent"].includes(m[0].role))return res.status(403).json({error:"Your role cannot send WhatsApp messages."});
  const target=await sql`SELECT v.id,c.phone_e164,c.whatsapp_opt_in,c.do_not_contact FROM public.conversations v JOIN public.contacts c ON c.id=v.contact_id WHERE v.id=${id} AND v.organisation_id=${m[0].organisation_id} AND v.channel='whatsapp' AND v.status IN ('open','pending') AND (v.assigned_to IS NULL OR v.assigned_to=${userId} OR ${["owner","supervisor"].includes(m[0].role)})`;
  if(!target.length)return res.status(404).json({error:"WhatsApp conversation not found in your queue."});
  const contact=target[0];
  if(!contact.phone_e164||!/^\+[1-9]\d{7,14}$/.test(contact.phone_e164))return res.status(400).json({error:"The contact does not have a valid international phone number."});
  if(!contact.whatsapp_opt_in||contact.do_not_contact)return res.status(403).json({error:"This contact has not opted in to WhatsApp messages or has requested no contact."});
  const pending=await sql`INSERT INTO public.messages(conversation_id,direction,body,delivery_status) VALUES(${id},'outbound',${body},'sending') RETURNING id`;
  let response:any,providerId="";
  try{
   response=await fetch("https://graph.facebook.com/"+version+"/"+phoneNumberId+"/messages",{method:"POST",headers:{"Authorization":"Bearer "+accessToken,"Content-Type":"application/json"},body:JSON.stringify({messaging_product:"whatsapp",recipient_type:"individual",to:contact.phone_e164.replace("+",""),type:"text",text:{preview_url:false,body}})});
   const data=await response.json();
   if(!response.ok){await sql`UPDATE public.messages SET delivery_status='failed' WHERE id=${pending[0].id}`;return res.status(502).json({error:"WhatsApp provider rejected the message.",provider_error:data?.error?.message||"Provider request failed."});}
   providerId=typeof data?.messages?.[0]?.id==="string"?data.messages[0].id:"";
   if(!providerId){await sql`UPDATE public.messages SET delivery_status='failed' WHERE id=${pending[0].id}`;return res.status(502).json({error:"WhatsApp provider did not return a message identifier."});}
  }catch{await sql`UPDATE public.messages SET delivery_status='failed' WHERE id=${pending[0].id}`;return res.status(502).json({error:"WhatsApp provider could not be reached."});}
  const saved=await sql`UPDATE public.messages SET provider_message_id=${providerId},delivery_status='sent' WHERE id=${pending[0].id} RETURNING id,provider_message_id,delivery_status,created_at`;
  return res.status(200).json({message:saved[0]});
 }catch{return res.status(503).json({error:"Message could not be sent. Please try again."});}
}