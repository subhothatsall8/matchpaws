export const initial=()=>({rows:[],events:[]})
export const ttl=15*60*1000
export function totals(rows){
 const pending=rows.reduce((sum,r)=>sum+(r.state==='pending'?r.amount:0),0)
 const donor=rows.reduce((sum,r)=>sum+r.paid,0)
 return {pending,donor,matched:donor}
}
export function transact(state,type,id,cap,eligible,pet,now=Date.now(),goal=1000000,meta=[]){
 const fail=error=>({error,state})
 const {rows,events}=state
 const found=rows.find(r=>r.id===id)
 let next
 if(type==='reserve'){
  if(!Number.isInteger(id)||id<1||id>999999)return fail('invalid')
  if(found)return fail('duplicate')
  if(!eligible||!pet)return fail('stopped')
  const {matched,pending}=totals(rows)
  if(!Number.isInteger(cap)||!Number.isInteger(goal)||cap>3000||cap<1||goal<1)return fail('cap')
  const amount=Math.min(10,goal/2-matched-pending,cap-matched-pending)
  if(amount<=0)return fail('cap')
  if(rows.length>=300||rows.filter(r=>now-r.at<10000).length>=5)return fail('limit')
  next={id,pet,at:now,state:'pending',paid:0,amount,meta}
 }else{
  if(!found)return fail('invalid')
  if(found.state==='pending'&&now-found.at>=ttl)type='expire'
  else if(type==='expire')return fail('invalid')
  const allowed={pending:['confirm','fail','expire'],confirmed:['partial','refund'],partial:['refund']}
  if(!allowed[found.state]?.includes(type)||type==='partial'&&found.paid<=5)return fail('invalid')
  const [status,paid]={expire:['expired',0],confirm:['confirmed',found.amount],fail:['failed',0],partial:['partial',found.paid-5],refund:['refunded',0]}[type]
  next={...found,state:status,paid}
 }
 const updated=found?rows.map(r=>r.id===id?next:r):[next,...rows]
 const {donor,matched,pending}=totals(updated)
 if(matched+pending>cap||2*(matched+pending)>goal||matched<0||matched!==donor)return fail('cap')
 const event=[new Date(now).toISOString(),id,...next.meta,next.pet,next.state,next.paid,donor,matched,pending,cap-matched-pending]
 return {state:{rows:updated,events:[...events,event]}}
}
export function expire(book,cap,goal,now){
 return book.rows.filter(r=>r.state==='pending'&&now-r.at>=ttl).reduce((b,r)=>transact(b,'expire',r.id,cap,false,null,now,goal).state,book)
}
