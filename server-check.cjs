'use strict'
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {randomUUID}=require('node:crypto')
const {mkdtempSync,writeFileSync,rmSync}=require('node:fs')
const {tmpdir}=require('node:os')
const path=require('node:path')
const {createApp}=require('./server.cjs')

async function setup(t,config={}){
  const dist=mkdtempSync(path.join(tmpdir(),'matchpaws-assets-'))
  writeFileSync(path.join(dist,'index.html'),'<h1>Demo</h1>')
  const server=createApp({file:':memory:',dist,...config})
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  const close=()=>new Promise(resolve=>server.close(resolve))
  t.after(async()=>{if(server.listening)await close();rmSync(dist,{recursive:true,force:true})})
  const url='http://127.0.0.1:'+server.address().port
  const raw=(route,opts)=>fetch(url+route,opts)
  async function state(cookie='') {
    const r=await raw('/api/state',{headers:{cookie}})
    assert.equal(r.status,200)
    const set=r.headers.get('set-cookie')
    const body=await r.json()
    return {cookie:set?.split(';')[0]||cookie,csrf:body.csrf,body,set}
  }
  async function post(s,gift,headers={},route='/api/gift'){
    const r=await raw(route,{method:'POST',headers:{cookie:s.cookie,'X-CSRF-Token':s.csrf,origin:url,'Content-Type':'application/json',...headers},body:typeof gift==='string'?gift:JSON.stringify(gift)})
    return {status:r.status,set:r.headers.get('set-cookie'),body:await r.json(),retry:r.headers.get('retry-after')}
  }
  return {state,post,raw,close}
}
const data=(need='Vet care')=>({id:randomUUID(),name:'Milo',match:'Vet care',need})

test('simultaneous identical retries return one gift, conflicting replay cannot change a gift',async t=>{
  const {state,post}=await setup(t)
  const s=await state(),g=data()
  const results=await Promise.all(Array.from({length:10},()=>post(s,g)))
  for(const r of results) {
    assert.equal(r.status,200)
    assert.deepEqual(r.body.paid,['Vet care'])
    assert.equal(r.body.sponsor,10)
    assert.equal(r.body.donor,10)
  }
  assert.equal((await post(s,{...g,need:'Food'})).status,409)
  assert.equal((await post(s,{...data('Food'),match:'Food'})).status,409)
  assert.equal((await post(s,{...data('Food'),name:'Luna'})).status,409)
})
test('distinct concurrent requests cannot spend the sponsor allowance twice',async t=>{
  const {state,post}=await setup(t)
  const s=await state()
  const results=await Promise.all(Array.from({length:30},(_,i)=>post(s,data(['Vet care','Food','Foster care'][i%3]))))
  assert.equal(results.filter(x=>x.status===200).length,3)
  assert.equal(results.filter(x=>x.status===409).length,27)
  const {body}=await state(s.cookie)
  assert.equal(body.paid.length,3)
  assert.equal(body.donor,30)
  assert.equal(body.sponsor,10)
})
test('new session is isolated, refresh retains state and reset revokes old cookies and tokens',async t=>{
  const {state,post}=await setup(t)
  const s=await state(),other=await state()
  assert.match(s.set,/HttpOnly; SameSite=Strict/)
  assert.equal((await post(s,data('Food'))).body.sponsor,0)
  assert.equal((await state(s.cookie)).body.donor,10)
  assert.equal((await state(other.cookie)).body.donor,0)
  const reset=await post(s,{}, {},'/api/reset')
  assert.equal(reset.status,200)
  assert.notEqual(reset.body.csrf,s.csrf)
  assert.deepEqual(reset.body.paid,[])
  assert.equal((await post(s,data())).status,403)
  assert.equal((await post({...s,cookie:reset.set.split(';')[0]},data())).status,403)
})
test('request validation rejects malformed data, payment overrides, cross-site and missing session',async t=>{
  const {state,post}=await setup(t)
  const s=await state()
  for(const value of ['{','[]','null',{...data(),amount:200},{...data(),name:'  '},{...data(),need:'Cash'},{...data(),name:'x'.repeat(31)},{...data(),id:'bad'}]){
    assert.equal((await post(s,value)).status,400)
  }
  assert.equal((await post(s,'a'.repeat(2050))).status,413)
  assert.equal((await post(s,data(),{'Content-Type':'text/plain'})).status,415)
  assert.equal((await post(s,data(),{origin:'https://other.example'})).status,403)
  assert.equal((await post(s,data(),{'X-CSRF-Token':''})).status,403)
  assert.equal((await post(s,data(),{cookie:''})).status,403)
  assert.deepEqual((await state(s.cookie)).body.paid,[])
})
test('rate limits cover new sessions, resets and invalid requests, then recover',async t=>{
  let now=100
  const {state,post,raw}=await setup(t,{clock:()=>now,writeLimit:2,readLimit:2})
  const s=await state(),s2=await state()
  assert.equal((await raw('/api/state')).status,429)
  assert.equal((await post(s,'[')).status,400)
  assert.equal((await post(s2,data())).status,200)
  const r=await post(s,{}, {},'/api/reset')
  assert.equal(r.status,429)
  assert.equal(r.retry,'60')
  now+=60
  assert.equal((await post(s,data())).status,200)
  now+=21600
  assert.equal((await post(s,data())).status,403)
  assert.equal((await state(s.cookie)).body.donor,0)
})
test('private assets and backend files are outside public routes',async t=>{
  const {raw}=await setup(t)
  const home=await raw('/')
  assert.equal(await home.text(),'<h1>Demo</h1>')
  assert.equal(home.headers.get('x-frame-options'),'DENY')
  for(const route of ['/server.cjs','/.matchpaws.sqlite','/%2e%2e%2findex.html','/.env','/api/other'])assert.equal((await raw(route)).status,404)
  assert.equal((await raw('/api/gift')).status,405)
})
test('file-backed state survives process recreation',async t=>{
  const temp=mkdtempSync(path.join(tmpdir(),'matchpaws-test-'))
  const file=path.join(temp,'test.sqlite')
  try{
    const a=await setup(t,{file})
    const s=await a.state()
    assert.equal((await a.post(s,data())).status,200)
    await a.close()
    const b=await setup(t,{file})
    try{
      const restored=await b.state(s.cookie)
      assert.equal(restored.body.sponsor,10)
      assert.equal(restored.body.donor,10)
    } finally {await b.close()}
  }finally{rmSync(temp,{recursive:true,force:true})}
})
test('Sponsor round serializes competing final gifts and refunds',async t=>{
 const {state,post}=await setup(t), s=await state()
 const send=async cmd=>(await post(s,cmd,{},'/api/board')).body
 assert.equal((await send({type:'new',cap:10,rev:0})).board.cap,10)
 const r=await Promise.all([1,2].map(id=>send({type:'give',id,pet:1,rev:1})))
 assert.equal(r.filter(a=>a.error).length,1)
 const row=r[0].board.rows[0]
 assert.match((await send({type:'give',id:3,pet:0,rev:2})).error,/exhausted/)
 assert.equal((await send({type:'refund',id:row.id,rev:2})).board.rev,3)
 assert.match((await send({type:'give',id:row.id,pet:2,rev:3})).error,/Duplicate/)
 assert.match((await send({type:'refund',id:row.id,rev:3})).error,/reversed/)
 assert.equal((await send({type:'give',id:4,pet:0,rev:3})).board.rev,4)
})
test('Rate limit, pause and invalid amounts',()=>{
 const {start,update}=require('./board.mjs')
 let b=start()
 for(let i=1;i<=5;i++)b=update(b,{type:'give',id:i,pet:1,rev:b.rev},1000).board
 assert.equal(b.rows.length,5)
 assert.match(update(b,{type:'give',id:6,pet:1,rev:5},1000).error,/High activity/)
 assert.match(update(b,{type:'new',cap:-10,rev:5}).error,/Invalid/)
 b=update(b,{type:'pause',rev:5}).board
 assert.match(update(b,{type:'give',id:6,pet:1,rev:6}).error,/paused/)
})
