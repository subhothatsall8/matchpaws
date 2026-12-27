'use strict'
// Single-process, simulated gifts only. The browser never sets amounts or balances.
const {DatabaseSync} = require('node:sqlite')
const {randomBytes} = require('node:crypto')
const {createServer} = require('node:http')
const {readFileSync,realpathSync,statSync} = require('node:fs')
const path = require('node:path')
const token = () => randomBytes(32).toString('hex')
const {start,update}=require('./board.mjs')
const needs = ['Food','Vet care','Foster care']
const ttl = 6*3600
const mime = {'.zip':'application/zip','.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2','.ico':'image/x-icon','.avif':'image/avif'}
class Rejected extends Error {
  constructor(status, message) { super(message); this.status=status }
}
function reject(status,message) {throw new Rejected(status,message)}
function parseGift(input) {
  if (Object.keys(input).sort().join(',')!=='id,match,name,need') reject(400,'Unexpected or missing gift fields.')
  const {id,match,need,name}=input
  if(typeof id!=='string'||!(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id))) reject(400,'Please retry with a new gift ID.')
  if(!needs.includes(match)||!needs.includes(need)) reject(400,'Choose a listed need.')
  if(typeof name!=='string'||!name.trim()||name.trim().length>30||/[<>\p{Cc}\p{Cf}]/u.test(name)) reject(400,'Enter a short pet name without special formatting.')
  return {id:id.toLowerCase(),match,need,name:name.trim().normalize('NFC')}
}
async function readJSON(req) {
  if(req.headers['content-type']?.split(';')[0].trim().toLowerCase()!=='application/json') reject(415,'Expected a JSON request.')
  const chunks=[]
  let n=0
  for await(const chunk of req.iterator({destroyOnReturn:false})){
    n+=chunk.length
    if(n>2048) reject(413,'Request too large.')
    chunks.push(chunk)
  }
  let obj
  try{obj=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Buffer.concat(chunks)))}catch{reject(400,'Invalid JSON.')}
  if(!obj||typeof obj!=='object'||Array.isArray(obj)) reject(400,'Expected a JSON object.')
  return obj
}

function createApp({file=process.env.MATCHPAWS_DB||path.join(__dirname,'.matchpaws.sqlite'),origin=process.env.PUBLIC_ORIGIN||'',dist=path.join(__dirname,'dist'),clock=()=>Math.floor(Date.now()/1000),writeLimit=35,readLimit=100}={}) {
  const root=realpathSync(dist)
  const db=new DatabaseSync(file)
  const external=origin?new URL(origin):null
  if(external && external.origin!==origin) throw Error('PUBLIC_ORIGIN must be an exact origin without a trailing slash')
  const secure=external?.protocol==='https:'
  const cookie=secure?'__Host-matchpaws':'matchpaws'
  db.exec(`
    PRAGMA busy_timeout=3000;
    PRAGMA journal_mode=WAL;
    PRAGMA foreign_keys=ON;
    CREATE TABLE IF NOT EXISTS sessions(
      sid TEXT PRIMARY KEY, csrf TEXT NOT NULL, expires INTEGER NOT NULL,
      pet TEXT, chosen TEXT CHECK(chosen IN ('Vet care','Food','Foster care'))
    ) STRICT;
    CREATE TABLE IF NOT EXISTS boards(sid TEXT PRIMARY KEY REFERENCES sessions(sid) ON DELETE CASCADE, data TEXT NOT NULL) STRICT;
    CREATE INDEX IF NOT EXISTS idx_expiry ON sessions(expires);
    CREATE TABLE IF NOT EXISTS gifts(
      sid TEXT REFERENCES sessions(sid) ON DELETE CASCADE NOT NULL,
      request_id TEXT NOT NULL, need TEXT NOT NULL CHECK(need IN ('Vet care','Food','Foster care')),
      matched INTEGER NOT NULL CHECK(matched IN(0,1)), created INTEGER NOT NULL,
      PRIMARY KEY(sid,request_id), UNIQUE(sid,need)
    ) STRICT;
    CREATE UNIQUE INDEX IF NOT EXISTS one_match ON gifts(sid) WHERE matched=1;
  `)
  const sql=Object.fromEntries(Object.entries({
    gc:'DELETE FROM sessions WHERE expires<=?',
    existing:'SELECT * FROM sessions WHERE sid=? AND expires>?',
    count:'SELECT count(*) AS n FROM sessions',
    create:'INSERT INTO sessions(sid,csrf,expires) VALUES(?,?,?)',
    remove:'DELETE FROM sessions WHERE sid=?',
    lock:'UPDATE sessions SET pet=?,chosen=? WHERE sid=?',
    rows:'SELECT request_id,need,matched FROM gifts WHERE sid=? ORDER BY rowid',
    add:'INSERT INTO gifts VALUES(?,?,?,?,?)'
  }).map(([key,q])=>[key,db.prepare(q)]))
  function transaction(work) {
    db.exec('BEGIN IMMEDIATE')
    try{const result=work();db.exec('COMMIT');return result}
    catch(e){db.exec('ROLLBACK'); throw e}
  }
  function current(sid,now) {
    const s=sql.existing.get(sid,now)
    const rows=sql.rows.all(sid)
    return {paid:rows.map(r=>r.need),name:s.pet,match:s.chosen,csrf:s.csrf,donor:10*rows.length,sponsor:rows.some(r=>r.matched)?10:0}
  }
  function record(s,input,now) {
    const {id,need,match,name}=parseGift(input)
    if(s.chosen!==null && (s.chosen!==match||s.pet!==name)) reject(409,'The first gift locked this pet and offer. Refresh or reset the demo.')
    const rows=sql.rows.all(s.sid)
    const retry=rows.find(r=>r.request_id===id)
    if(retry && retry.need!==need) reject(409,'This gift ID has already been used.')
    if(!retry) {
      if(rows.some(r=>r.need===need)) reject(409,'That gift has already been counted. Refresh for the latest balance.')
      if(s.chosen===null) sql.lock.run(name,match,s.sid)
      sql.add.run(s.sid,id,need,Number(need===match),now)
    }
    return current(s.sid,now)
  }
  let minute=-1
  const limits=new Map()
  function throttle(ip,write,now) {
    const window=Math.floor(now/60)
    if(minute!==window){ limits.clear();minute=window;sql.gc.run(now) }
    if(!limits.has(ip)){
      if(limits.size>=10000) reject(429,'Sandbox busy. Retry in one minute.')
      limits.set(ip,{read:0,write:0})
    }
    const usage=limits.get(ip)
    if(write?++usage.write>writeLimit:++usage.read>readLimit) reject(429,'Too many requests. Retry in one minute.')
  }
  function asset(req,res,route){
    if(!['GET','HEAD'].includes(req.method)) reject(405,'Method not allowed.')
    let pathname
    try{pathname=decodeURIComponent(route)}catch{reject(400,'Invalid URL.')}
    if(pathname==='/') pathname='/index.html'
    if(!/^\/(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_-][A-Za-z0-9_.-]*$/.test(pathname)) reject(404,'Not found.')
    const type=mime[path.extname(pathname)]
    if(!type) reject(404,'Not found.')
    let data
    try {
      const target=realpathSync(path.join(root,pathname))
      if(!target.startsWith(root+path.sep)||!statSync(target).isFile()) throw Error()
      data=readFileSync(target)
    } catch { reject(404,'Not found.') }
    res.writeHead(200,{'Content-Type':type,'Content-Length':data.length})
    res.end(req.method==='HEAD'?undefined:data)
  }
  const app=createServer({requestTimeout:15000,headersTimeout:10000,maxHeaderSize:8192},async(req,res)=>{
    res.setHeader('Cache-Control','no-store')
    res.setHeader('X-Content-Type-Options','nosniff')
    res.setHeader('Referrer-Policy','no-referrer')
    res.setHeader('X-Frame-Options','DENY')
    res.setHeader('Content-Security-Policy',"default-src 'self'; base-uri 'none'; object-src 'none'; frame-ancestors 'none'; form-action 'none'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:")
    const respond=(status,body)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(body))}
    try{
      const host=req.headers.host
      if(!host || (external ? host!==external.host : !/^(?:localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host))) reject(403,'Unrecognized host.')
      const route=req.url.split('?')[0]
      if(!route.startsWith('/api/')) return asset(req,res,route)
      if(!['/api/state','/api/gift','/api/reset','/api/board'].includes(route)) reject(404,'Not found.')
      const write=route!=='/api/state'
      if(req.method!==(write?'POST':'GET')) reject(405,'Method not allowed.')
      if((req.headers.origin && req.headers.origin!==(origin||'http://'+host))||req.headers['sec-fetch-site']==='cross-site') reject(403,'Use this site directly.')
      throttle(req.socket.remoteAddress,write,clock())
      const input=write?await readJSON(req):null
      const now=clock()
      const sid=(req.headers.cookie||'').split(';').map(p=>p.trim()).find(v=>v.startsWith(cookie+'='))?.slice(cookie.length+1)||''
      const result=transaction(()=>{
        const s=sql.existing.get(sid,now)
        let retained
        if(write){
          if(!s||req.headers['x-csrf-token']!==s.csrf) reject(403,'Session changed. Please refresh.')
          if(route==='/api/board'){
            const row=db.prepare('SELECT data FROM boards WHERE sid=?').get(s.sid)
            const b=row?JSON.parse(row.data):start()
            const result=update(b,input,now*1000)
            if(result.board!==b) db.prepare('INSERT OR REPLACE INTO boards VALUES(?,?)').run(s.sid,JSON.stringify(result.board))
            return {state:result}
          }
          if(route==='/api/gift') return {state:record(s,input,now)}
          if(Object.keys(input).length) reject(400,'Reset accepts no fields.')
          retained=db.prepare('SELECT data FROM boards WHERE sid=?').get(sid)
          sql.remove.run(sid)
        } else if(s) return {state:current(sid,now)}
        if(sql.count.get().n>=10000) reject(429,'Sandbox capacity reached. Try again later.')
        const fresh=token()
        sql.create.run(fresh,token(),now+ttl)
        if(retained)db.prepare('INSERT INTO boards VALUES(?,?)').run(fresh,retained.data)
        return {sid:fresh,state:current(fresh,now)}
      })
      if(result.sid) res.setHeader('Set-Cookie',cookie+'='+result.sid+'; HttpOnly; SameSite=Strict; Path=/; Max-Age='+ttl+(secure?'; Secure':''))
      respond(200,result.state)
    } catch(e) {
      if(!req.complete) {res.setHeader('Connection','close');req.resume()}
      if(e.status===429) res.setHeader('Retry-After',60)
      if(e instanceof Rejected) respond(e.status,{error:e.message})
      else {console.error('Sandbox service error',e.code||'unknown');respond(500,{error:'Cannot record this gift. Please refresh.'})}
    }
  })
  app.on('close',()=>db.close())
  return app
}
module.exports={createApp}
if(require.main===module){
  const app=createApp()
  app.listen(Number(process.env.PORT||4187),process.env.HOST||'127.0.0.1',()=>{
    console.log('MatchPaws sandbox listening on port',app.address().port)
  })
}

