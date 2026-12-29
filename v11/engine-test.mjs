import {rank,pick,apply,quote,spent,raised,blank11} from './engine.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const data=JSON.parse(fs.readFileSync('v11/fixtures.json'))
const times=[]
for(const x of data){
const start=performance.now()
for(const [k,v] of Object.entries(x.results))assert(Math.abs(rank(x,k)-Math.max(0,v))<1e-10)
times.push(performance.now()-start)
}
times.sort((a,b)=>a-b)
console.log('PASS 25000 score comparisons. Node',process.version,'ms per 5 scores plus assertions p50/p95',times[2500],times[4750])
let z=blank11()
const tx=x=>{const next=apply(z,x);assert.notEqual(next,z);z=next}
for(let i=0;i<10;i++)tx({type:'rescue',name:'Pet '+i,goal:50000,home:i%2,need:i%3,review:true,risk:.3,end:20})
for(let i=0;i<3;i++)tx({type:'sponsor',mode:'all',home:-1,need:-1,cap:3000,limit:25,end:10,ratio:1})
for(let i=0;i<3;i++)tx({type:'pilot',id:i,sp:0,a:0,b:i+1})
assert.equal(apply(z,{type:'pilot',id:3,sp:0,a:0,b:5}),z)
tx({type:'strategy',sp:0,mode:'funds'})
assert.equal(pick(z,z.sponsors[0]),2)
assert.equal(quote(z,1,0,10),0)
assert.equal(quote(z,2,0,10),10)
tx({type:'strategy',sp:0,mode:'protected'})
assert.equal(quote(z,2,0,10),0)
tx({type:'strategy',sp:0,mode:'all'})
for(let i=1;i<=1500;i++){
 const id=i%10,sp=i%3,gift=5+i%25,match=quote(z,id,sp,gift)
 const g={type:'gift',id,sp,gift,match,ref:i}
 tx(g);assert.equal(apply(z,g),z)
 if(i%4===0){tx({type:'refund',ref:i});assert.equal(apply(z,{type:'refund',ref:i}),z)}
 assert(spent(z,sp)<=3000&&raised(z,id)<=50000)
}
for(let i=0;i<10;i++)tx({type:'day'})
tx({type:'refund',ref:1});assert.equal(quote(z,1,1,10),0)
assert.equal(quote(z,1,-1,10),0)
console.log('PASS ten appeals, three pledges, 1500 gifts, duplicates, refund, budget, expiry and strategy checks')
