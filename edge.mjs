import {DurableObject} from 'cloudflare:workers'
import {start,update} from './board.mjs'
const ttl=21600
const token=()=>crypto.randomUUID()+crypto.randomUUID()
const reply=(data,status=200,cookie)=>Response.json(data,{status,headers:{
 'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',
 ...(cookie?{'Set-Cookie':cookie}:{})}})
const fail=(status,error)=>reply({error},status)
const needs=['Food','Vet care','Foster care']
const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i

export default {
 async fetch(req,env){
  const {origin,pathname,protocol,hostname}=new URL(req.url)
  const action=pathname.slice(5)
  if(!['state','gift','board','reset'].includes(action))return fail(404,'Unknown route.')
  const write=action!=='state'
  if(req.method!==(write?'POST':'GET'))return fail(405,'Unsupported method.')
  const local=protocol==='http:'&&['127.0.0.1','localhost'].includes(hostname)
  if(!local&&protocol!=='https:')return fail(403,'HTTPS required.')
  if((write||req.headers.has('origin'))&&req.headers.get('origin')!==origin||req.headers.get('sec-fetch-site')==='cross-site')return fail(403,'Use this site directly.')
  if(!(await env.LIMIT.limit({key:req.headers.get('CF-Connecting-IP')||'local'})).success)return fail(429,'Wait one minute.')
  const key=local?'matchpaws':'__Host-matchpaws'
  let sid=(req.headers.get('Cookie')||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(key+'='))?.slice(key.length+1)
  if(!/^[a-f0-9-]{72}$/.test(sid||''))sid=null
  let data={}
  if(write){
   if(!sid||!req.headers.has('X-CSRF-Token'))return fail(403,'Reload the ledger.')
   if(req.headers.get('content-type')?.split(';')[0]!=='application/json')return fail(415,'JSON required.')
   if(!req.headers.has('content-length')||!(Number(req.headers.get('content-length'))<=2048))return fail(413,'Invalid request size.')
   try{data=await req.json()}catch{return fail(400,'Invalid JSON.')}
   if(!data||typeof data!=='object'||Array.isArray(data))return fail(400,'Expected an object.')
  }
  const run=id=>env.SESSIONS.getByName(id).process(action,data,req.headers.get('X-CSRF-Token'))
  if(sid){
   const {status,value}=await run(sid)
   if(!value.reset&&(status!==410||write))return reply(value,status)
  }
  if(write&&action!=='reset')return fail(403,'Reload the ledger.')
  sid=token()
  const value=await env.SESSIONS.getByName(sid).init()
  return reply(value,200,key+'='+sid+'; Path=/; HttpOnly; SameSite=Strict; Max-Age='+ttl+(local?'':'; Secure'))
 }
}
function view(s){
 const paid=Object.values(s.gifts)
 return {paid,name:s.name,match:s.match,csrf:s.csrf,donor:paid.length*10,sponsor:paid.includes(s.match)?10:0}
}
export class Session extends DurableObject {
 async init(){
  const s={name:null,match:null,gifts:{},csrf:token(),board:start(),expires:Date.now()+ttl*1000}
  await this.ctx.storage.setAlarm(s.expires)
  this.ctx.storage.kv.put('state',s)
  return view(s)
 }
 async alarm(){await this.ctx.storage.deleteAll()}
 process(action,d,csrf){
  const s=this.ctx.storage.kv.get('state')
  const error=(status,error)=>({status,value:{error}})
  const ok=value=>({value,status:200})
  if(!s||s.expires<=Date.now())return error(410,'Session expired. Reload.')
  if(action==='state')return ok(view(s))
  if(csrf!==s.csrf)return error(403,'Reload the ledger.')
  if(action==='reset'){
   if(Object.keys(d).length)return error(400,'Unexpected fields.')
   this.ctx.storage.kv.delete('state')
   return ok({reset:true})
  }
  if(action==='board'){
   const result=update(s.board,d)
   if(result.board!==s.board)this.ctx.storage.kv.put('state',{...s,board:result.board})
   return ok(result)
  }
  if(Object.keys(d).sort().join()!=='id,match,name,need'||typeof d.id!=='string'||!uuid.test(d.id)||!needs.includes(d.need)||!needs.includes(d.match)||typeof d.name!=='string'||!d.name.trim()||d.name.trim().length>30||/[<>\p{Cc}\p{Cf}]/u.test(d.name))return error(400,'Invalid gift details.')
  const name=d.name.trim().normalize('NFC'),id=d.id.toLowerCase()
  if(s.match&&(s.match!==d.match||s.name!==name))return error(409,'The pet and match are locked.')
  if(s.gifts[id]===d.need)return ok(view(s))
  if(s.gifts[id]||Object.values(s.gifts).includes(d.need))return error(409,'Gift already counted.')
  s.name=name
  s.match=d.match
  s.gifts[id]=d.need
  this.ctx.storage.kv.put('state',s)
  return ok(view(s))
 }
}
