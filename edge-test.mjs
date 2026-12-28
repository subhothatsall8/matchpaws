import assert from 'node:assert/strict'
const origin=process.argv[2]||'http://127.0.0.1:8793'
const request=async(path='state',body,cookie='',csrf='',site=origin)=>{
 const res=await fetch(origin+'/api/'+path,{headers:{origin:site,cookie,'X-CSRF-Token':csrf,'Content-Type':'application/json'},...(body?{method:'POST',body:JSON.stringify(body)}:{})})
 const set=res.headers.get('set-cookie')||''
 if(set&&origin.startsWith('https:'))assert.match(set,/HttpOnly; SameSite=Strict;.*; Secure/)
 if(!res.headers.get('content-type')?.includes('json'))throw Error('Unexpected response '+res.status)
 return {status:res.status,data:await res.json(),cookie:set.split(';')[0]}
}
const a=await request(),b=await request()
assert.equal(a.status,200)
assert.ok(a.cookie&&a.cookie!==b.cookie)
const post=(path,d)=>request(path,d,a.cookie,a.data.csrf)
const gift={name:'Luna',need:'Food',match:'Food',id:crypto.randomUUID()}
assert.equal((await request('gift',gift,a.cookie,b.data.csrf)).status,403)
assert.equal((await request('gift',gift,a.cookie,a.data.csrf,'https://example.org')).status,403)
assert.equal((await post('gift',{...gift,amount:999})).status,400)
const pair=await Promise.all([post('gift',gift),post('gift',{...gift,id:crypto.randomUUID()})])
assert.deepEqual(pair.map(r=>r.status).sort(),[200,409])
assert.equal((await request('state',null,a.cookie)).data.sponsor,10)
assert.equal((await request('state',null,b.cookie)).data.sponsor,0)
const give={type:'give',rev:0,id:123,pet:1}
assert.equal((await post('board',give)).data.board.rows.length,1)
assert.ok((await post('board',give)).data.error)
assert.equal((await post('board',{type:'refund',rev:1,id:123})).data.board.rev,2)
const reset=await post('reset',{})
assert.equal(reset.data.donor,0)
assert.ok(reset.cookie&&reset.cookie!==a.cookie)
assert.equal((await post('gift',gift)).status,410)
console.log('PASS session isolation, CSRF, origin, amounts, concurrent dedup, match, stale update, refund, reset, revoked session')
