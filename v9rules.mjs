import {tail} from './v10/risk.mjs'
import {initial,transact,expire,totals} from './campaign.mjs'

export function estimate(row,pet){
 if(!Array.isArray(row)||row.length!==5)return null
 const [kind,months,size,without,withOffer]=row
 const ok=(x,max)=>['string','number'].includes(typeof x)&&String(x).trim()!==''&&Number.isInteger(+x)&&+x>=0&&+x<=max
 if(!['cat','dog'].includes(kind)||!ok(months,255)||!ok(size,100000)||!ok(without,+size)||!ok(withOffer,+size))return null
 const risk=pet.table[kind][pet.age_max.findIndex(c=>+months<=c)]
 const n=+size,p=(+without+1)/(n+10),q=(+withOffer+1)/(n+10)
 const gain=q-p, floor=gain-.84*Math.sqrt((p*(1-p)+q*(1-q))/(n+11))
 const pValue=tail(n,+without,+withOffer)
 return {risk,gain,floor,q,pValue,priority:pValue<=.05/3&&n>=8&&floor>.005?floor/q*(.75+.25*risk):0}
}
export function parseEvidence(s){
 const obj=JSON.parse(s)
 if(!obj||!['cat','dog'].includes(obj.species)||!['months','visitorsPerArm','without','withMatch'].every(k=>Number.isInteger(obj[k])))throw Error('format')
 if(Object.keys(obj).length!==5)throw Error('aggregate only')
 return [obj.species,obj.months,obj.visitorsPerArm,obj.without,obj.withMatch]
}
export function settlement(state,event,clock){
 const reject=reason=>({state,reason})
 const {id,cap,goal,split,book,seen}=state
 if(event.campaign!==id||event.currency!=='MYR'||!['SP-01','SP-02'].includes(event.sponsor))return reject('scope')
 if(!Number.isSafeInteger(event.key)||event.key<1||seen.includes(event.key))return reject('duplicate')
 if(!['reserve','confirm','fail','partial','refund','chargeback'].includes(event.action))return reject('invalid')
 const {action,ref,sponsor,amount}=event
 const snapshot=expire(book,cap,goal,clock)
 const row=snapshot.rows.find(r=>r.id===ref)
 const own=totals(snapshot.rows.filter(r=>r.meta[0]===sponsor))
 if(action==='reserve'){
  if(clock>=state.deadline)return reject('closed')
  const allocation=sponsor==='SP-01'?split:cap-split
  if(own.pending+own.matched+amount>allocation)return reject('cap')
 }else if(!row||row.meta[0]!==sponsor||row.state==='expired')return reject('stale')
 const result=transact(snapshot,action==='chargeback'?'refund':action,ref,cap,true,id,clock,goal,[sponsor,event.key])
 if(result.error)return reject(result.error)
 const updated=result.state.rows.find(x=>x.id===ref)
 const expected=action==='partial'?5:action==='chargeback'||action==='refund'?row.paid:updated.amount
 if(!Number.isFinite(amount)||amount!==expected)return reject('amount')
 return {state:{...state,book:result.state,seen:[...seen,event.key]},reason:'ok'}
}
export function rehearsal(){
 let state={id:'CASE-9',cap:20,goal:40,split:10,book:initial(),seen:[],deadline:2000000}
 const checks=[]
 function send(action,reason,changes={},time=checks.length*100){
  const event={key:checks.length+1,campaign:'CASE-9',sponsor:'SP-01',action,currency:'MYR',amount:10,ref:1,...changes}
  const response=settlement(state,event,time)
  checks.push([action,reason,response.reason===reason])
  state=JSON.parse(JSON.stringify(response.state))
 }
 send('confirm','stale')
 send('reserve','scope',{campaign:'OTHER'})
 send('reserve','scope',{currency:'USD'})
 send('reserve','ok')
 send('confirm','duplicate',{key:4})
 send('reserve','cap',{ref:2})
 send('confirm','scope',{campaign:'OTHER'})
 send('confirm','amount',{amount:1})
 send('confirm','ok')
 send('confirm','invalid')
 send('reserve','ok',{ref:2,sponsor:'SP-02'})
 send('confirm','ok',{ref:2,sponsor:'SP-02'})
 send('partial','ok',{amount:5})
 send('chargeback','ok',{amount:5})
 send('reserve','ok',{ref:3})
 send('confirm','stale',{ref:3},910000)
 send('reserve','closed',{ref:4},2000001)
 return {checks,net:totals(expire(state.book,20,40,2000002).rows)}
}
