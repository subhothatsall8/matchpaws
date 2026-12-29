import {display} from './language.js'
import RoundHistory from './RoundHistory.jsx'
import React,{useState,useEffect} from 'react'
import pet from './pet.json'
import field from './field.json'
import outreach from './outreach.json'
import trials from './adaptive.json'
import {update,start} from './board.mjs'

const names=['Milo','Luna','Kopi']
const audiences={Stable:[40,85,60],Shifted:[92,38,48],Flat:[30,30,30]}
const pct=x=>(x*100).toFixed(1)+'%'
const valid=(x,min,max)=>x!==''&&Number.isInteger(+x)&&+x>=min&&+x<=max
const key='matchpaws-round-v3'
function score(kind,age,n,a,b){
 if(!valid(age,0,255)||!valid(n,1,100000)||!valid(a,0,+n)||!valid(b,0,+n))return null
 const risk=pet.table[kind][pet.age_max.findIndex(x=>+age<=x)]
 const p=(+a+1)/(+n+2),q=(+b+1)/(+n+2)
 const floor=q-p-1.96*Math.sqrt((q*(1-q)+p*(1-p))/(+n+2))
 return {risk,priority:risk*Math.max(0,floor)}
}
const defaults=mode=>names.map((_,i)=>[i===1?'dog':'cat',[4,48,24][i],500,30,audiences[mode][i]])
export default function Studio({api,csrf,ms}){
 const t=(en,bm)=>ms?bm:en
 const [profiles,edit]=useState(()=>defaults('Stable')),[mode,change]=useState('Stable')
 const [b,set]=useState(start),[msg,say]=useState(''),[cap,limit]=useState(300),[ref,num]=useState(1)
 const [segment,pick]=useState(0),[months,term]=useState(3),[light,busy]=useState(false)
 const scores=profiles.map(row=>score(...row))
 const ok=scores.every(Boolean)
 const best=ok?scores.reduce((j,s,i)=>s.priority>scores[j].priority?i:j,0):0
 const lead=ok&&scores[best].priority>0?best:-1
 const active=b.rows.filter(r=>!r.refund),spent=10*active.length,left=b.cap-spent
 const group=field.segments[segment]
 const available=!!(navigator.locks&&location.protocol!=='file:')
 function local(cmd){
   const saved=available?JSON.parse(localStorage.getItem(key))||start():b
   const result=update(saved,cmd)
   if(available&&result.board!==saved)localStorage.setItem(key,JSON.stringify(result.board))
   return result
 }
 async function action(type,fields={}){
   busy(true)
   try{
     const cmd={type,rev:b.rev,...fields}
     const result=api?await api('board',cmd,csrf):available?await navigator.locks.request(key,()=>local(cmd)):local(cmd)
     set(prev=>!api&&prev.rev>result.board.rev?prev:result.board)
     say(result.error||({give:'Gift matched.',refund:'Reversed. Credit restored.',new:'New round started.'}[type]||''))
   }catch(e){say(e.message)}
   finally{busy(false)}
 }
 useEffect(()=>{
   if(api&&!csrf)return
   action('read')
   if(api)return
   function refresh(e){if(e.key===key&&e.newValue)set(JSON.parse(e.newValue))}
   window.addEventListener('storage',refresh)
   return ()=>window.removeEventListener('storage',refresh)
 },[csrf])
 const rows=['demo_reference,animal,donor_RM,sponsor_RM,recorded_utc,reversed_utc',...b.rows.map(r=>[r.id,names[r.pet],r.refund?0:10,r.refund?0:10,new Date(r.time).toISOString(),r.refund?new Date(r.refund).toISOString():''].join(','))]
 const blocked=light||(api&&!csrf)
 return <section className="studio unit" id="sponsor">
 <small>{t('Sponsor dashboard','Papan pemuka penaja')} / {api?'SQLite':available?t('Shared across tabs','Dikongsi antara tab'):t('This tab only','Tab ini sahaja')}</small>
 <h2>{t('Who gets the next RM10?','Siapa dapat RM10 seterusnya?')}</h2>
 <p>{t('Three fictional rescues. Change their age or trial counts to see where a match could help. No money moves.','Tiga haiwan rekaan. Ubah umur atau hasil percubaan untuk melihat keutamaan padanan. Tiada wang dipindahkan.')}</p>
 <section className="choices">{Object.keys(audiences).map((m,i)=><button key={m} aria-pressed={mode===m} onClick={()=>{edit(defaults(m));change(m)}}>{t(['Vet demand','Food demand','No lift'][i],['Rawatan','Makanan','Tiada kesan'][i])}</button>)}</section>
 <p>{t('Simulated trials per animal. Enter equal visitor counts per arm, then gifts without and with a match.','Simulasi setiap haiwan. Masukkan pelawat setiap kumpulan dan bilangan derma tanpa dan dengan padanan.')}</p>
 {profiles.map((row,i)=><section className="candidate" key={i}>
 <h3>{names[i]}<small>{t(['Food','Vet care','Foster care'][i],['Makanan','Rawatan','Jagaan'][i])}</small></h3>
 {row.map((v,j)=>{
 const changeOne=e=>{change('');edit(profiles.map((x,k)=>k===i?x.map((y,l)=>l===j?e.target.value:y):x))}
 return <label key={j}>{t(['Species','Age (mo)','Per arm','Without','With'][j],['Spesies','Bulan','Pelawat','Tanpa','Dengan'][j])}
 {j===0?<select value={v} onChange={changeOne}><option value="cat">{t('Cat','Kucing')}</option><option value="dog">{t('Dog','Anjing')}</option></select>:<input type="number" value={v} onChange={changeOne}/>}</label>})}
 <label>{t('100+ day risk','Risiko 100+ hari')}<strong>{scores[i]?pct(scores[i].risk):'—'}</strong></label>
 <button disabled={blocked||!ok||!left||b.paused||!valid(ref,1,9999)} className={lead===i?'primary':''} onClick={()=>action('give',{id:+ref,pet:i})}>{t('Match','Padan')} RM10</button>
 </section>)}
 <p className="pick" role="status">{!ok?t('Check ages (0–255 months), visitors (1–100,000) and gift counts.','Semak umur, pelawat dan derma.'):b.paused?t('Matching paused','Padanan dijeda'):left===0?t('Budget exhausted','Bajet habis'):lead<0?t('No clear gain. Run a randomized trial.','Tiada kesan jelas. Jalankan ujian rawak.'):t('Suggested match: ','Cadangan: ')+names[lead]+' · '+t('priority score ','skor ')+scores[lead].priority.toFixed(4)}</p>
 <RoundHistory board={b} names={names} t={t} blocked={blocked} refund={id=>action('refund',{id})}/>
 <details><summary>{t('How the ranking works','Cara keutamaan dikira')}</summary>
 <p>{t('PetFinder.my historical listings estimate the chance of no recorded adoption in 100 days. We multiply this risk by the positive part of a conservative response estimate from the trial you entered. Add one success and one failure per arm, then subtract 1.96 standard errors from the rate difference. This ranking is a heuristic. A person decides where to match.','Rekod lama PetFinder.my digunakan untuk menganggar kebarangkalian tiada pengambilan direkodkan dalam 100 hari. Risiko ini didarab dengan bahagian positif anggaran respons konservatif daripada percubaan anda. Tambah satu kejayaan dan satu kegagalan bagi setiap kumpulan, kemudian tolak 1.96 ralat piawai daripada perbezaan kadar. Kedudukan ini hanya panduan. Manusia menentukan padanan akhir.')}</p>
 <p>{pet.n.toLocaleString('en-US')}{t(' single animals · ',' haiwan individu · ')}{pet.groups}{t(' rescue accounts · grouped AUC ',' akaun penyelamat · AUC berkumpulan ')}{pet.auc.toFixed(3)} ({pet.auc_ci.map(x=>x.toFixed(3)).join(' – ')}){t(' · age alone ',' · umur sahaja ')}{pet.age_auc.toFixed(3)}{t('. Waiting time cannot predict whether someone will give.','. Tempoh menunggu tidak dapat meramalkan derma seseorang.')}</p></details>
 <section id="ledger">
 <h3>{t('Sponsor balance','Baki penaja')}</h3>
 <progress value={spent} max={b.cap}/>
 <section className="metrics">{[left,spent,spent,spent*2].map((v,i)=><strong key={i}><small>{t(['Available','Donors','Matched','Total'][i],['Baki','Penderma','Penaja','Jumlah'][i])}</small>RM{v}</strong>)}</section>
 <section className="choices">
 <label>{t('Gift reference (1–9999)','Rujukan (1–9999)')}<input type="number" value={ref} onChange={e=>num(e.target.value)}/></label>
 <button onClick={()=>num(Math.min(9999,Math.max(0,...b.rows.map(r=>r.id))+1))}>{t('Next reference','Rujukan baru')}</button>
 <button disabled={blocked} onClick={()=>action('pause')}>{b.paused?t('Resume','Sambung'):t('Pause','Jeda')}</button>
 <button onClick={()=>action('read')} disabled={blocked}>{t('Refresh','Muat semula')}</button>
 <a className="under" download="matchpaws-demo.csv" href={'data:text/csv;charset=utf-8,'+encodeURIComponent(rows.join('\n'))}>{t('Export CSV','Eksport CSV')}</a>
 </section>
 <p role="status" className="pick">{msg?display(msg,ms):t('One RM10 match per reference. Reuse a number to test duplicate protection.','Satu padanan bagi setiap rujukan. Cuba nombor sama untuk menguji sekatan.')}</p>
 {b.rows.slice(-5).reverse().map(r=><section className="line" key={r.id}><b>#{r.id} · {names[r.pet]}</b>{r.refund?t('Reversed','Dipulangkan'):<><strong>RM10 + RM10</strong><button disabled={blocked} onClick={()=>action('refund',{id:r.id})}>{t('Refund','Pulangkan')}</button></>}</section>)}
 <details><summary>{t('Start another budget or plan monthly support','Bajet baharu atau sokongan bulanan')}</summary>
 <section className="choices"><label>{t('Monthly RM','RM sebulan')}<input type="number" value={cap} onChange={e=>limit(e.target.value)}/></label><label>{t('Months','Bulan')}<input type="number" value={months} onChange={e=>term(e.target.value)}/></label>
 <strong>{valid(cap,10,3000)&&+cap%10===0&&valid(months,1,12)?'RM'+cap*months+' / '+months+t(' mo',' bulan'):'RM10–3000 × 1–12'}</strong>
 <button disabled={blocked||!valid(cap,10,3000)||+cap%10!==0} onClick={()=>{action('new',{cap:+cap});num(1)}}>{t('Clear round & set monthly cap','Kosongkan dan tetapkan had')}</button></section></details>
 <small>{api?t('Server rehearsal. Use fictional data only. Each session lasts up to six hours. Reset clears the board. No payments.','Simulasi pelayan. Data rekaan sahaja. Sesi sehingga enam jam. Tetapan semula mengosongkan papan. Tiada bayaran.'):t('Rehearsal only. A new round clears this ledger. Export first. Browser records can be edited locally. No identity or payment verification.','Simulasi sahaja. Eksport sebelum memulakan pusingan baru. Rekod boleh diubah. Tiada pengesahan bayaran.')}</small>
 </section>
 <details id="proof"><summary>{t('Adaptive trial results · 300 runs per audience','Keputusan percubaan adaptif · 300 simulasi setiap kumpulan')}</summary>
 <p>{t('Separate simulated pilots, then 1,000 new visits with RM300 per policy. When evidence is weak, use random offers. Figures show donor RM without sponsor money.','Selepas simulasi awal berasingan, setiap strategi menerima 1,000 lawatan baharu dan RM300. Gunakan tawaran rawak jika bukti lemah. Angka menunjukkan derma dalam RM tanpa dana penaja.')}</p>
 <section className="scroll"><table><thead><tr><th>{t('Audience','Kumpulan')}</th><th>{t('Random','Rawak')}</th><th>{t('Fixed vet','Rawatan tetap')}</th><th>{t('Adaptive','Adaptif')}</th><th>{t('Fallbacks','Pilihan sandaran')}</th></tr></thead><tbody>{['Stable','Shifted','Flat','Adverse'].map(m=><tr key={m}><td>{display(m,ms)}</td>{[1,2,5].map(i=><td key={i}>{trials[m].donor[i]}</td>)}<td>{trials[m].fallback}/300</td></tr>)}</tbody></table></section></details>
 <details id="history"><summary>{t('Real donor evidence · 1:1 matching','Bukti penderma sebenar · padanan 1:1')}</summary>
 <p>{t('US mailing experiment, held-out data. These groups describe past donors. They do not set animal priorities.','Eksperimen surat di AS menggunakan data ujian yang diasingkan. Kumpulan ini menggambarkan penderma terdahulu dan tidak menentukan keutamaan haiwan.')}</p>
 <label>{t('Months since last gift','Bulan sejak derma terakhir')}<select value={segment} onChange={e=>pick(+e.target.value)}>{field.segments.map((s,i)=><option key={s.key} value={i}>{ms?s.label.replace('months','bulan'):s.label}</option>)}</select></label>
 <p>{t('Change per letter USD ','Perubahan setiap surat dalam USD ')}{group.test.usd_delta.toFixed(3)}{t(' · 95% interval ',' · julat 95% ')}{group.test.usd_ci.map(v=>v.toFixed(3)).join(t(' to ',' hingga '))}{t('. Best training segment versus random on held-out letters: USD ','. Segmen latihan terbaik berbanding pemilihan rawak pada surat ujian: USD ')}{field.vs_random.usd_delta.toFixed(3)} ({field.vs_random.usd_ci.map(v=>v.toFixed(3)).join(t(' to ',' hingga '))}).</p>
 <p>{t('Separate outreach question, using the same study’s control arm. With room to contact 20%, response in the ranked group was ','Analisis berasingan menggunakan kumpulan kawalan kajian yang sama. Dengan had menghubungi 20%, kadar respons kumpulan mengikut kedudukan ialah ')}{pct(outreach.top_rate)}{t(' versus ',' berbanding ')}{pct(outreach.random_rate)}{t(' under random selection. This measures past responses, not gains from sending a letter.',' untuk pemilihan rawak. Ini mengukur respons lalu, bukan kesan menghantar surat.')}</p></details>
 </section>
}
