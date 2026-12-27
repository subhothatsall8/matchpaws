export const start=()=>({cap:300,paused:false,rows:[],rev:0})
export function update(board,cmd,now=Date.now()){
 const {type,id,pet,rev}=cmd
 const fail=error=>({board,error})
 if(type==='read')return {board}
 if(rev!==board.rev)return fail('Balance changed. Review before retrying.')
 const b={...board,rev:rev+1,rows:board.rows.slice()}
 const clean=fields=>Object.keys(cmd).sort().join()===fields
 if(type==='new'&&clean('cap,rev,type')&&Number.isInteger(cmd.cap)&&cmd.cap>=10&&cmd.cap<=3000&&cmd.cap%10===0)return {board:{...start(),cap:cmd.cap,rev:b.rev}}
 if(type==='pause'&&clean('rev,type'))b.paused=!b.paused
 else if(type==='refund'&&clean('id,rev,type')){
   const i=b.rows.findIndex(r=>r.id===id&&!r.refund)
   if(i<0)return fail('Already reversed or unknown reference.')
   b.rows[i]={...b.rows[i],refund:now}
 }else if(type==='give'&&clean('id,pet,rev,type')){
   if(!Number.isInteger(id)||id<1||id>9999||!Number.isInteger(pet)||pet<0||pet>2)return fail('Invalid rehearsal reference.')
   if(b.paused)return fail('Sponsor paused.')
   if(b.rows.some(r=>r.id===id))return fail('Duplicate blocked. This reference was used.')
   if(b.rows.filter(r=>!r.refund).length*10>=b.cap)return fail('Budget exhausted.')
   if(b.rows.length>=400||b.rows.filter(r=>now-r.time<10000).length>=5)return fail('High activity. Wait ten seconds or close the round.')
   b.rows.push({id,pet,time:now})
 }else return fail('Invalid action.')
 return {board:b}
}
