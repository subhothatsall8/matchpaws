import {initial,totals,expire} from '../campaign.mjs'
import {settlement} from '../v9rules.mjs'
export function portfolio(){
 const create=id=>({id,goal:100,cap:60,split:30,deadline:1200000,seen:[],book:initial()})
 const campaigns=[create('FOOD'),create('VET')],stopped=new Set(),entries=[]
 const used=s=>campaigns.reduce((v,c)=>{const x=totals(c.book.rows.filter(r=>r.meta[0]===s));return v+x.matched+x.pending},0)
 function send(i,s,action,ref,at=1){
  const c=campaigns[i]
  for(const item of campaigns)item.book=expire(item.book,item.cap,item.goal,at)
  const e={sponsor:s,action,amount:10,ref,campaign:c.id,key:entries.length+1,currency:'MYR'}
  let status
  if(action==='withdraw'){stopped.add(s);status='withdraw'}
  else if(action==='reserve'&&(stopped.has(s)||used(s)+10>20))status='blocked'
  else {const r=settlement(c,e,at);campaigns[i]=r.state;status=r.reason}
  entries.push([c.id,s,action,status,used('SP-01'),used('SP-02')])
 }
 const a='SP-01',b='SP-02'
 send(0,a,'reserve',1);send(1,a,'reserve',1);send(0,a,'reserve',2)
 send(1,a,'confirm',1,1000);send(0,b,'reserve',2,1100);send(0,b,'confirm',2,1500)
 send(1,b,'withdraw',0,1600);send(1,b,'reserve',2,1700)
 send(0,a,'confirm',1,910000);send(1,a,'refund',1,1300000)
 return entries
}
