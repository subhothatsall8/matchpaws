export function auditRound({rows,cap}){
 const events=[],seen=new Set(),net=[0,0,0]
 let ok=Number.isInteger(cap)&&cap>=10&&cap<=3000&&cap%10===0
 for(const r of rows){
  if(!Number.isInteger(r.id)||r.id<1||r.id>9999||seen.has(r.id)||
     !Number.isInteger(r.pet)||r.pet<0||r.pet>2||!Number.isSafeInteger(r.time)||r.time<=0||
     (r.refund!==undefined&&(!Number.isSafeInteger(r.refund)||r.refund<r.time)))return {ok:false}
  seen.add(r.id)
  events.push({id:r.id,pet:r.pet,time:r.time,change:-10})
  if(r.refund)events.push({id:r.id,pet:r.pet,time:r.refund,change:10})
  else net[r.pet]+=10
 }
 events.sort((a,b)=>a.time-b.time)
 let balance=cap,tie=false
 events.forEach((event,i)=>{
  if(events[i-1]?.time===event.time)tie=true
  balance+=event.change
  event.left=balance
  if(balance<0||balance>cap)ok=false
 })
 const used=net.reduce((a,v)=>a+v,0)
 return {events,net,used,balance,tie,ok:ok&&balance===cap-used}
}
export function auditCSV(report,names,cap){
 if(!report.ok)throw Error('Review required')
 const lines=['simulation,event_utc,reference,animal,event,cap_RM,budget_change_RM,balance_RM']
 for(const e of report.events)lines.push(['DEMO',new Date(e.time).toISOString(),e.id,names[e.pet],e.change<0?'match':'refund',cap,e.change,report.tie?'':e.left].join(','))
 return lines.join('\r\n')
}
