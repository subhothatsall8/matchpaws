import assert from 'node:assert/strict'
import {auditRound,auditCSV} from './audit.mjs'
const a={time:100,id:1,pet:0,refund:200},b={time:300,id:2,pet:1}
const run=(...rows)=>auditRound({cap:10,rows})
assert.equal(run().balance,10)
assert.deepEqual(run(a,b).events.map(e=>e.left),[0,10,0])
assert.deepEqual(run(a,b).net,[0,10,0])
assert.equal(run(a,a).ok,false)
assert.equal(run({...a,refund:90}).ok,false)
assert.equal(run({...a,refund:400},b).ok,false)
assert.equal(run({...a,refund:300},b).tie,true)
assert.match(auditCSV(run(a,b),['Milo','Luna'],10),/Milo,refund,10,10,10/)
assert.throws(()=>auditCSV(run(b,b),[],10))
console.log('9 round checks passed')
