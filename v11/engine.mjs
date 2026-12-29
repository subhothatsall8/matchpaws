import {tail} from '../v10/risk.mjs'
export const modes=['funds','efficient','protected','balanced','welfare','all','off']
export function rank({n,a,b,risk,urgent},mode){
 if(mode==='all')return 1
 if(mode==='off'||n<20)return 0
 const p=(a+1)/(n+10),q=(b+1)/(n+10),d=q-p,s=Math.sqrt((p*(1-p)+q*(1-q))/(n+11))
 const score={funds:d,efficient:d/q,protected:tail(n,a,b)<=.05/9&&d-.84*s>.005?(d-.84*s)/q:0,
 balanced:(d-.65*s)/Math.sqrt(q),welfare:(d-.65*s)/Math.sqrt(q)*(1+risk+Number(urgent))}
 return Math.max(0,score[mode]||0)
}
export const blank11=()=>({list:[],sponsors:[],ledger:[],day:0,attempts:0})
export const raised=(state,id)=>state.ledger.filter(g=>g.id===id&&!g.void).reduce((a,g)=>a+g.gift+g.match,0)
export const spent=(state,sp)=>state.ledger.filter(g=>g.sp===sp&&!g.void).reduce((a,g)=>a+g.match,0)
export const eligible=(s,c,z)=>s&&s.end>z.day&&!s.stop&&c.end>z.day&&c.review&&(s.need===-1||s.need===c.need)&&(s.home===-1||s.home===c.home)&&c.goal>raised(z,c.id)
export function pick(z,s){
 if(!s)return -1
 let best=0,id=-1
 for(const c of z.list)if(eligible(s,c,z)){
 const v=rank(c,s.mode)
 if(v>best){best=v;id=c.id}
 }
 return id
}
export function quote(z,id,sp,gift){
 const c=z.list[id],s=z.sponsors[sp]
 if(!c||c.end<=z.day||!Number.isInteger(gift)||gift<1||gift>c.goal-raised(z,id))return null
 if(!eligible(s,c,z)||(s.mode!=='all'&&pick(z,s)!==id))return 0
 return Math.min(s.limit,Math.floor(gift*s.ratio),s.cap-spent(z,sp),c.goal-raised(z,id)-gift)
}
const int=(x,lo,hi)=>Number.isSafeInteger(x)&&x>=lo&&x<=hi
export function apply(z,e){
 const c=z.list[e.id],s=z.sponsors[e.sp]
 if(e.type==='rescue'&&int(e.goal,10,1000000)&&int(e.end,z.day+1,z.day+365)&&int(e.need,0,2)&&int(e.home,0,1)&&e.name?.trim()&&e.name.length<=36&&Number.isFinite(e.risk)&&e.risk>=0&&e.risk<=1&&z.list.length<10){
 return {...z,list:[...z.list,{...e,id:z.list.length,n:0,a:0,b:0,used:0}]}
 }
 if(e.type==='sponsor'&&modes.includes(e.mode)&&int(e.cap,5,50000)&&int(e.limit,1,e.cap)&&int(e.end,z.day+1,z.day+365)&&int(e.need,-1,2)&&int(e.home,-1,1)&&[.5,1,2].includes(e.ratio)&&z.sponsors.length<10){
 return {...z,sponsors:[...z.sponsors,{...e,id:z.sponsors.length}]}
 }
 if(e.type==='day')return {...z,day:z.day+1}
 if(e.type==='stop'&&s)return {...z,sponsors:z.sponsors.map(x=>x===s?{...s,stop:true}:x)}
 if(e.type==='strategy'&&s&&modes.includes(e.mode))return {...z,sponsors:z.sponsors.map(x=>x===s?{...s,mode:e.mode}:x)}
 if(e.type==='refund'&&z.ledger.some(g=>g.ref===e.ref&&!g.void&&!g.pilot))return {...z,ledger:z.ledger.map(g=>g.ref===e.ref?{...g,void:true}:g)}
 if(e.type==='gift'){
 const match=quote(z,e.id,e.sp,e.gift)
 if(match===null||match!==e.match||!int(e.ref,1,999999)||z.ledger.some(g=>g.ref===e.ref))return z
 return {...z,ledger:[...z.ledger,{...e,day:z.day}]}
 }
 if(e.type==='pilot'&&c&&s&&eligible(s,c,z)&&s.mode!=='off'&&s.ratio===1&&s.limit>=5&&c.n<60&&(c.n>0||z.list.filter(x=>x.n>0).length<3)&&int(e.a,0,20)&&int(e.b,0,20)){
 const used=z.ledger.filter(x=>x.sp===e.sp&&x.pilot).reduce((v,g)=>v+g.match,0)
 if(s.cap-spent(z,e.sp)<100||s.cap*.2-used<100||c.goal-raised(z,c.id)<300)return z
 const item={gift:5*(e.a+e.b),match:5*e.b,sp:e.sp,id:e.id,pilot:true,ref:-(z.ledger.length+1),day:z.day}
 return {...z,list:z.list.map(x=>x===c?{...c,a:c.a+e.a,b:c.b+e.b,n:c.n+20}:x),ledger:[...z.ledger,item]}
 }
 return z
}
export function block(random=Math.random){
 let a=0,b=0
 for(let i=0;i<20;i++){
 const first=random()<.5,x=random(),y=random()
 a+=Number((first?x:y)<.07);b+=Number((first?y:x)<.23)
 }
 return {a,b}
}
