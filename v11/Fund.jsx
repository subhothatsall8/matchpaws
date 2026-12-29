import React,{useState} from 'react'
import {apply,blank11,raised,spent,pick,quote,modes,rank,block} from './engine.mjs'
import pet from '../pet.json'
import report from '../v11.json'
import './fund.css'
const rm=x=>'RM'+Number(x).toFixed(2),pct=x=>(100*x).toFixed(1)+'%'
const link=x=>'data:text/plain;charset=utf-8,'+encodeURIComponent(x)
const risk=(kind,age)=>pet.table[kind][pet.age_max.findIndex(x=>age<=x)]
function example(){
 let z=blank11()
 for(const [name,kind,age,need,urgent] of [['Luna','dog',48,1,true],['Milo','cat',4,0,false],['Kopi','cat',24,2,false]]){
 z=apply(z,{type:'rescue',name,kind,age,need,goal:800,home:need%2,end:30,risk:risk(kind,age),urgent,review:true})
 }
 return z
}
function Select({name,opts,value,set}){
 return <label>{name}<select value={value} onChange={e=>set(typeof value==='number'?+e.target.value:e.target.value)}>{opts.map(([k,x])=><option key={k} value={k}>{x}</option>)}</select></label>
}
function Num({name,x,set,min=0,max=1000000}){
 return <label>{name}<input type="number" inputMode="numeric" min={min} max={max} value={Number.isNaN(x)?'':x} onChange={e=>set(e.target.valueAsNumber)}/></label>
}
const options=a=>a.map((x,i)=>[i,x])
export default function Fund({t,ms}){
 const [art,setArt]=useState('')
 React.useEffect(()=>{setArt(document.querySelector('.portrait img')?.src||'')},[])
 const [z,Z]=useState(example),[id,I]=useState(0),[sp,P]=useState(-1),[page,G]=useState(0),[msg,N]=useState(''),[amount,A]=useState(10),[ref,R]=useState(1),[anon,D]=useState(true),[monthly,M]=useState(false),[confirm,Q]=useState(false)
 const [form,F]=useState({name:'',kind:'cat',age:6,need:0,home:0,goal:500,days:30,review:false,urgent:false})
 const [sponsor,S]=useState({cap:500,limit:25,days:30,need:-1,home:-1,mode:'balanced',ratio:1})
 const [step,T]=useState(0),[horizon,H]=useState(6),[retention,U]=useState(90),[success,B]=useState(95)
 const [overhead,O]=useState([5,0,0,0,0,0]),[volume,W]=useState(1)
 const [views,V]=useState(1000),[rates,L]=useState([60,20,50,90,3])
 const [cap,C]=useState(250),[rule,K]=useState('funds')
 const c=z.list[id],s=z.sponsors[sp],match=quote(z,id,sp,amount),paid=raised(z,id),best=pick(z,s)
 const need=t(['Food','Vet care','Foster care'],['Makanan','Rawatan','Jagaan']),species=[['cat',t('Cat','Kucing')],['dog',t('Dog','Anjing')]]
 const homes=[[0,'A'],[1,'B']],any=[-1,t('Any','Semua')],names=t(['Donor gain','Efficiency','Protected','Balanced','Welfare','Every eligible gift','Pause','Random','Pilot only','No match'],['Tambahan derma','Kecekapan','Terlindung','Seimbang','Kebajikan','Semua derma layak','Jeda','Rawak','Rintis sahaja','Tiada padanan'])
 const label=k=>names[[...modes,'random','pilot','none'].indexOf(k)]
 const strategies=modes.map(x=>[x,label(x)])
 const pages=t(['Give','Rescue','Pledges','Receipts','Results','Tour'],['Derma','Selamatkan','Ikrar','Resit','Hasil','Panduan'])
 const go=i=>{G(i);N('');Q(false)}
 React.useEffect(()=>{const open=e=>go(e.detail);window.addEventListener('fund-tab',open);return()=>window.removeEventListener('fund-tab',open)},[])
 const status={bad:t('Check limits, dates and amounts. Maximum ten campaigns and ten pledges.','Semak had, tarikh dan jumlah. Maksimum sepuluh kempen dan sepuluh ikrar.'),gift:t('Thank you. Practice receipt created.','Terima kasih. Resit latihan telah dikeluarkan.'),dup:t('Check the amount and use a new receipt number.','Semak jumlah dan gunakan nombor resit baharu.'),ok:t('Updated in this session.','Dikemas kini dalam sesi ini.'),pilot:t('Pilot unavailable. Check the rules below.','Rintis tidak tersedia. Semak syarat di bawah.')}
 function send(e){
 const v=apply(z,e)
 if(z===v){N(e.type==='pilot'?'pilot':e.type==='gift'?'dup':'bad');return false}
 Z(v);Q(false);N(e.type==='gift'?'gift':'ok');return true
 }
 const sponsors=<Select name={t('Use pledge','Gunakan ikrar')} value={sp} set={i=>{P(i);Q(false)}} opts={[[-1,t('No sponsor','Tanpa penaja')],...z.sponsors.map(x=>[x.id,'SP'+(x.id+1)+' · '+label(x.mode)+' · '+rm(x.cap-spent(z,x.id))])]} />
 const current=<Select name={t('Selected appeal','Kempen terpilih')} value={id} set={i=>{I(i);Q(false)}} opts={z.list.map(x=>[x.id,x.name+' · '+need[x.need]+' #'+(x.id+1)])}/>
 const fields=(obj,set)=>key=>v=>set({...obj,[key]:v})
 const f=fields(form,F),p=fields(sponsor,S)
 const rows=report.results.filter(x=>x.cap===cap),r=rows.find(x=>x.policy===rule)
 const guide=t(['Pick a rescue. Give without a sponsor.','Create a fictional appeal with zero history.','Create a RM500 pledge. Choose a reviewed appeal and run a pilot.','Change the strategy. Every eligible gift can match without trial history.','Check the split, confirm and reverse the gift.','Compare the return from the first visitor.'],['Pilih haiwan. Derma tanpa penaja.','Cipta kempen rekaan tanpa sejarah derma.','Cipta ikrar RM500. Pilih kempen yang disemak dan jalankan rintis.','Tukar strategi. Semua derma layak boleh dipadankan tanpa data lalu.','Semak pecahan, sahkan dan pulangkan derma.','Bandingkan hasil daripada pelawat pertama.'])
 const ledger=z.ledger.filter(g=>!g.void),rr=ledger.filter(g=>g.monthly).reduce((a,x)=>a+x.gift,0)
 const ok=[...rates,retention,success].every(x=>Number.isFinite(x)&&x>=0&&x<=100)&&Number.isInteger(views)&&views>0&&views<=1000000
 const projected=rates.reduce((a,x,i)=>[...a,a.at(-1)*(i===4?1-x/100:x/100)],[views])

 return <section id="fund11" className="fund11" aria-labelledby="fund-title">
 <small>{t('MatchPaws V11 · practice only · resets on reload','MatchPaws V11 · latihan sahaja · ditetapkan semula apabila dimuat semula')}</small>
 <h2 id="fund-title">{t('Small gifts, shared care','Derma kecil, kasih bersama')}</h2>
 <div className="menu11">{pages.map((x,i)=><button key={i} aria-pressed={i===page} onClick={()=>go(i)}>{x}</button>)}</div>
 <div aria-live="polite">{msg&&<p className="notice11">{status[msg]}</p>}</div>
 {page===0&&<>
 <div className="cards11 scroll">{z.list.map(x=><button aria-pressed={id===x.id} key={x.id} onClick={()=>{I(x.id);Q(false);N('')}}>
 <span className="avatar11" aria-hidden="true">{art?<img alt="" src={art} style={{objectPosition:x.kind==='cat'?'right center':'left center'}}/>:x.kind==='cat'?'🐈':'🐕'}</span><b>{x.name}</b><span>{need[x.need]} · {t('Shelter','Pusat')} {x.home?'B':'A'}</span><progress value={raised(z,x.id)} max={x.goal} aria-label={x.name}/><span>{rm(raised(z,x.id))} / {rm(x.goal)}</span></button>)}</div>
 <div className="duo11"><div><h3>{c.name} · {need[c.need]}</h3>
 <p>{t(['Help keep the food bowl full during recovery.','Help cover a visit to the vet.','Help cover temporary care while a home is found.'],['Bantu sediakan makanan sepanjang pemulihan.','Bantu tanggung kos rawatan veterinar.','Bantu tanggung kos jagaan sementara menunggu keluarga angkat.'])[c.need]}</p>
 <p>{rm(c.goal-paid)} {t('left','lagi')} · {Math.max(0,c.end-z.day)} {t('days remaining','hari lagi')} · {c.review?t('Demo review complete','Semakan demo selesai'):t('Expense pending','Perbelanjaan belum disemak')}</p>
 <div className="menu11">{[5,10,25,50].map(x=><button key={x} aria-pressed={amount===x} onClick={()=>{A(x);Q(false)}}>RM{x}</button>)}</div>
 <Num name={t('Your amount (RM)','Jumlah anda (RM)')} x={amount} set={x=>{A(x);Q(false)}} min={1} max={c.goal-paid}/>
 {sponsors}
 <label className="tick11"><input type="checkbox" checked={anon} onChange={e=>D(e.target.checked)}/>{t('Anonymous gift','Derma tanpa nama')}</label>
 <label className="tick11"><input type="checkbox" checked={monthly} onChange={e=>M(e.target.checked)}/>{t('Monthly intent · first gift only','Niat bulanan · derma pertama sahaja')}</label>
 </div><div className="slip11"><small>{t('Practice checkout','Simulasi bayaran')}</small><h3>{match===null?'—':rm(amount+match)}</h3>
 <p>{match===null?t('Check the amount, remaining goal and deadline.','Semak jumlah, baki sasaran dan tarikh akhir.'):rm(amount)+' + '+rm(match)+' '+t('from sponsor','daripada penaja')}</p>
 <p>{!match?t('Direct gift. No matching credit applied.','Derma langsung. Tiada kredit padanan.'):t('Matched under the selected pledge.','Dipadankan mengikut ikrar terpilih.')}</p>
 <Num name={t('Receipt number','Nombor resit')} x={ref} set={x=>{R(x);Q(false)}} min={1} max={999999}/>
 <p>{t('Fictional checkout. No payment or subscription.','Simulasi sahaja. Tiada bayaran atau langganan.')}</p>
 <button className="pay11" disabled={match===null} onClick={()=>{if(!confirm){Q(true);N('');return}if(send({type:'gift',ref,id,sp,gift:amount,match,anon,monthly})){R(Math.max(...z.ledger.map(g=>g.ref),ref)+1);G(3)}}}>{confirm?t('Confirm simulation','Sahkan simulasi'):t('Review gift','Semak derma')}</button>
 <a download="appeal.txt" href={link([c.name,need[c.need],rm(c.goal-paid),t('Practice appeal only','Kempen latihan sahaja')].join(' · '))}>{t('Share a summary','Kongsi ringkasan')}</a></div></div></>}
 {page===1&&<><h3>{t('Start with no history','Mulakan tanpa data terdahulu')}</h3>
 <div className="grid11"><label>{t('Rescue name','Nama haiwan')}<input maxLength="36" value={form.name} onChange={e=>f('name')(e.target.value)}/></label>
 <Select name={t('Animal','Haiwan')} opts={species} value={form.kind} set={f('kind')}/><Num name={t('Months old','Umur dalam bulan')} x={form.age} set={f('age')} max={255}/>
 <Select name={t('Expense','Perbelanjaan')} opts={options(need)} value={form.need} set={f('need')}/><Select name={t('Shelter','Pusat')} opts={homes} value={form.home} set={f('home')}/>
 <Num name={t('Target RM','Sasaran RM')} min={10} x={form.goal} set={f('goal')}/><Num name={t('Days open','Tempoh hari')} x={form.days} set={f('days')} min={1} max={365}/></div>
 {['review','urgent'].map((k,i)=><label className="tick11" key={k}><input type="checkbox" checked={form[k]} onChange={e=>f(k)(e.target.checked)}/>{i?t('Priority flagged by shelter','Keutamaan ditandakan oleh pusat'):t('Expense checked in demo','Perbelanjaan disemak dalam demo')}</label>)}
 <button onClick={()=>{if(!Number.isInteger(form.age)||form.age<0||form.age>255){N('bad');return}if(send({...form,type:'rescue',risk:risk(form.kind,form.age),end:z.day+form.days})){I(z.list.length);G(0);requestAnimationFrame(()=>document.querySelector('#fund11 .cards11 button[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'}));F({...form,name:''})}}}>{t('Add appeal','Tambah kempen')}</button></>}
 {page===2&&<><h3>{t('One pledge across appeals','Satu ikrar untuk beberapa kempen')}</h3>
 <div className="grid11"><Num name={t('Total RM','Jumlah RM')} x={sponsor.cap} set={p('cap')} min={5} max={50000}/><Num name={t('Per gift RM','Setiap derma RM')} x={sponsor.limit} set={p('limit')} min={1} max={50000}/>
 <Select name={t('Ratio','Nisbah')} opts={[[.5,'1:2'],[1,'1:1'],[2,'2:1']]} value={sponsor.ratio} set={p('ratio')}/>
 <Select name={t('Eligible expense','Perbelanjaan layak')} opts={[any,...options(need)]} value={sponsor.need} set={p('need')}/><Select name={t('Eligible shelter','Pusat layak')} opts={[any,...homes]} value={sponsor.home} set={p('home')}/>
 <Num name={t('Term in days','Tempoh dalam hari')} x={sponsor.days} set={p('days')} min={1} max={365}/>
 <Select name={t('Initial strategy','Strategi awal')} value={sponsor.mode} set={p('mode')} opts={strategies}/></div>
 <button onClick={()=>{if(send({...sponsor,type:'sponsor',end:z.day+sponsor.days}))P(z.sponsors.length)}}>{t('Create pledge','Cipta ikrar')}</button>
 <div id="decision11" className="grid11">{sponsors}{current}{s&&<Select name={t('Active strategy','Strategi aktif')} opts={strategies} value={s.mode} set={mode=>send({type:'strategy',sp,mode})}/>}</div>
 {s&&<><p role="status">{t('Selected for matching','Dipilih untuk padanan')} · {s.stop||s.end<=z.day||spent(z,sp)>=s.cap?t('Closed','Ditutup'):s.mode==='all'?label('all'):best<0?t('Hold','Tangguh'):z.list[best].name} · {rm(spent(z,sp))} / {rm(s.cap)}</p>
 <p>{t('Donor gain ranks response lift. Efficiency divides by matched response. Balanced discounts uncertainty. Welfare adds waiting risk and a shelter priority flag. Protected requires a one-sided Fisher test at 0.05/9.','Tambahan derma mengikut peningkatan respons. Kecekapan membahagikannya dengan respons padanan. Seimbang mengambil kira ketidakpastian. Kebajikan menambah risiko menunggu dan tanda keutamaan. Terlindung memerlukan ujian Fisher satu hala pada 0.05/9.')}</p>
 <div className="cards11 scroll">{z.list.filter(x=>x.n||x.id===id).map(x=><div key={x.id}><b>{x.name}</b><p>{x.a} → {x.b} / {x.n} · {rank(x,s.mode).toFixed(3)}</p></div>)}</div>
 <p>{t('Pilot up to three reviewed appeals. Select them before seeing outcomes. Each block simulates 20 pairs at 7% vs 23% response. Requires 1:1, RM5 per gift, RM100 pilot headroom and RM300 goal room. Up to three blocks each. Pilot uses at most 20% of the pledge.','Rintis bagi maksimum tiga kempen yang disemak. Pilih sebelum melihat keputusan. Setiap blok mensimulasikan 20 pasangan pada kadar 7% dan 23%. Perlu nisbah 1:1, RM5 setiap derma, ruang rintis RM100 dan baki sasaran RM300. Maksimum tiga blok setiap kempen dan 20% ikrar.')}</p>
 <div className="menu11"><button onClick={()=>send({type:'pilot',sp,id,...block()})}>{t('Simulate 20 pairs','Simulasi 20 pasangan')}</button><button onClick={()=>send({type:'stop',sp})}>{t('Withdraw pledge','Tarik balik ikrar')}</button><button onClick={()=>go(0)}>{t('Try checkout','Cuba bayaran')}</button></div></>}
 <p>{t('Practice day','Hari latihan')} {z.day+1}</p><button onClick={()=>send({type:'day'})}>{t('Advance one day','Maju sehari')}</button></>}
 {page===3&&<><h3>{t('Where the money went','Aliran dana')}</h3>
 <p>{t('Donors','Penderma')} {rm(ledger.reduce((v,g)=>v+g.gift,0))} · {t('Sponsors','Penaja')} {rm(ledger.reduce((v,g)=>v+g.match,0))}</p>
 {[...z.ledger].reverse().map(g=><div key={g.ref} className="entry11"><b>{g.pilot?t('Pilot','Rintis'):'#'+g.ref} · {z.list[g.id].name}</b> {g.sp>=0?'SP'+(g.sp+1):'—'} · {rm(g.gift)} + {rm(g.match)} {g.anon?t('Anonymous','Tanpa nama'):''}{g.monthly?' · '+t('Monthly','Bulanan'):''}
 {g.void?t('Reversed','Dibatalkan'):!g.pilot&&<><button onClick={()=>send({type:'refund',ref:g.ref})}>{t('Reverse receipt','Batalkan resit')}</button><a href={link([t('Thank you','Terima kasih'),z.list[g.id].name,'#'+g.ref,rm(g.gift),rm(g.match),t('Simulation','Simulasi')].join(' · '))} download={'gift-'+g.ref+'.txt'}>{t('Save receipt','Simpan resit')}</a></>}</div>)}
 <a download="portfolio.json" href={link(JSON.stringify(z,null,2))}>{t('Download sponsor statement','Muat turun penyata penaja')}</a>
 <div className="grid11"><Select name={t('Renewal months','Bulan pembaharuan')} opts={[3,6,12].map(x=>[x,x])} value={horizon} set={H}/><Num name={t('Monthly retention %','Kekal bulanan %')} x={retention} set={U} max={100}/><Num name={t('Payment success %','Bayaran berjaya %')} x={success} set={B} max={100}/></div>
 <p>{t('Projected future donor cash, no sponsor renewal','Unjuran derma akan datang tanpa pembaharuan penaja')} · {ok?rm(Array.from({length:horizon},(_,i)=>rr*(retention/100)**(i+1)*success/100).reduce((a,b)=>a+b,0)):'—'}</p>
 <details><summary>{t('Donation funnel · assumptions','Corong derma · andaian')}</summary><div className="grid11"><Num name={t('Visitors','Pelawat')} x={views} set={V} min={1}/>{rates.map((x,i)=><Num key={i} name={t(['Views %','Intent %','Checkout %','Paid %','Refunds %'],['Paparan %','Niat %','Bayaran %','Dibayar %','Bayaran balik %'])[i]} x={x} max={100} set={v=>L(rates.map((a,j)=>i===j?v:a))}/>)}</div><output>{ok?projected.map(x=>x.toFixed(1)).join(' → '):'—'}</output></details></>}
 {page===4&&<><h3>{t('From the first visitor','Daripada pelawat pertama')}</h3><p>{t('3,600 synthetic worlds. Each starts with zero history and 1,000 visits. The same worlds run at five caps. RM5 vouchers. Loss includes RM5 hosting and 2% fees.','3,600 simulasi bermula tanpa sejarah dengan 1,000 lawatan. Setiap simulasi diuji pada lima had. Baucar RM5. Kerugian termasuk pengehosan RM5 dan caj 2%.')}</p>
 <div className="grid11"><Select name={t('Voucher pool RM','Dana baucar RM')} value={cap} set={C} opts={[50,100,250,500,1000].map(x=>[x,x])}/><Select name={t('Compare rule','Bandingkan dasar')} value={rule} set={K} opts={rows.map(x=>[x.policy,label(x.policy)])}/></div>
 <div className="duo11"><div className="slip11" aria-live="polite"><small>{t('Net donor lift','Tambahan derma bersih')}</small><h3>{rm(r.net[0])}</h3><p>95% · {r.net.slice(1).map(rm).join(' – ')}</p><p>{t('After RM30 labour','Selepas kos kerja RM30')} {rm(r.staffed)}<br/>{t('Vs random','Berbanding rawak')} {rm(r.paired[0])}<br/>{t('Loss frequency','Kekerapan kerugian')} {pct(r.loss)}<br/>{t('Priority spending','Belanja keutamaan')} {rm(r.urgent)}<br/>{t('Mean goals reached out of three','Purata sasaran tercapai daripada tiga')} {r.funded.toFixed(2)}</p></div>
 <div><p>{t('Spend → · Net donor gain ↑ · Select a point','Belanja → · Tambahan derma bersih ↑ · Pilih titik')}</p><div className="plot11">{rows.map((v,i)=><button key={i} title={label(v.policy)} aria-label={label(v.policy)} aria-pressed={rule===v.policy} onClick={()=>K(v.policy)} style={{left:(6+86*v.spend/cap)+'%',bottom:(10+76*(v.net[0]+5)/Math.max(...rows.map(a=>a.net[0]+5)))+'%',background:v.loss>.45?'#9a402a':'#235346'}}>{i+1}</button>)}</div><p>{label(rule)} · {rm(r.spend)} / RM{cap} · {t('Unused before refunds','Baki sebelum bayaran balik')} {rm(r.unused)}</p></div></div>
 <details id="business11"><summary>{t('Monthly break-even and overhead','Kos bulanan dan titik pulang modal')}</summary>
 <div className="grid11"><Num name={t('Visits per 1,000 active users','Lawatan bagi 1,000 pengguna aktif')} min={1} max={1000000} x={volume*1000} set={x=>W(x/1000)}/>
 {overhead.map((x,i)=><Num key={i} name={t(['Hosting RM','Storage RM','Labour RM','Acquisition RM','Verification RM','Pilot setup RM'],['Pengehosan RM','Storan RM','Tenaga kerja RM','Pemerolehan RM','Pengesahan RM','Persediaan rintis RM'])[i]} x={x} set={v=>O(overhead.map((a,j)=>j===i?v:a))}/>)}</div>
 {overhead.every(x=>x>=0&&x<=1000000)&&volume>=.001&&volume<=1000?<p>{t('Net donor gain after costs','Tambahan derma bersih selepas kos')} {rm((r.net[0]+5)*volume-overhead.reduce((a,b)=>a+b,0))} · {t('Break-even overhead','Kos operasi pulang modal')} {rm((r.net[0]+5)*volume)} · {t('Local inference RM0. Linear projection with proportional pledges. Editable assumptions.','Inferens setempat RM0. Unjuran linear dengan ikrar berkadar. Andaian boleh diubah.')}</p>:<p>{t('Check costs and traffic.','Semak kos dan trafik.')}</p>}</details>
 <details><summary>{t('All strategies and assumptions','Semua strategi dan andaian')}</summary>{rows.map(x=><p key={x.policy}>{label(x.policy)} · {rm(x.spend)} → {rm(x.net[0])} · {pct(x.loss)}</p>)}<p>{t('Rust points indicate loss above 45%. Some points overlap. Use the selector for exact values. These results apply to the fixed voucher experiment only.','Titik perang menunjukkan kerugian melebihi 45%. Sesetengah titik bertindih. Gunakan pemilih untuk nilai tepat. Hasil ini khusus untuk eksperimen baucar tetap.')}</p><a href={link(JSON.stringify(report))} download="v11.json">{t('Save results','Simpan hasil')}</a></details></>}
 {page===5&&<><h3>{step+1}/6 · {pages[[0,1,2,2,3,4][step]]}</h3><p>{guide[step]}</p><button onClick={()=>{go([0,1,2,2,0,4][step]);T((step+1)%6)}}>{t('Open this step','Buka langkah ini')}</button></>}
 </section>
}
