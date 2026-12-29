import {estimate} from './v9rules.mjs'
import {display} from './language.js'
import Campaign from './Campaign.jsx'
import RoundHistory from './RoundHistory.jsx'
import React,{useState,useEffect} from 'react'
import pet from './pet.json'
import field from './field.json'
import outreach from './outreach.json'
import trials from './adaptive.json'
import {update,start} from './board.mjs'

const names=['Milo','Luna','Kopi']
const audiences={Stable:[40,85,60],Shifted:[92,38,48],Flat:[30,30,30],Adverse:[20,15,25]}
const pct=x=>(x*100).toFixed(1)+'%'
const valid=(x,min,max)=>x!==''&&Number.isInteger(+x)&&+x>=min&&+x<=max
function PetFace({kind}){
 const cat=kind==='cat'
 return <svg className="petFace" aria-hidden="true" viewBox="0 0 48 48">
 <circle cx="24" cy="24" r="24" fill={cat?'var(--peach)':'var(--lime)'}/>
 <g fill="var(--surface)" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
 {cat?<path d="M10 26 11 10 20 16Q24 15 28 16L37 10 38 26C38 42 10 42 10 26Z"/>:<><path d="M11 24C10 7 38 7 37 24L35 33Q24 43 13 33Z"/><path fill="var(--peach)" d="M16 13Q4 13 6 29Q14 31 16 13ZM32 13Q44 13 42 29Q34 31 32 13Z"/></>}
 <path d="M18 24v1m12-1v1m-8 3h4l-2 2zM20 32q2 2 4-2 2 4 4 2" fill="currentColor"/>
 {cat&&<path d="M6 27l9 1m-8 4 8-2m27-3-9 1m8 4-8-2"/>}
 </g></svg>
}
const key='matchpaws-round-v3'
const score=(...row)=>estimate(row,pet)
const defaults=mode=>names.map((_,i)=>[i===1?'dog':'cat',[4,48,24][i],500,30,audiences[mode][i]])
export default function Studio({api,csrf,ms,announce}){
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
 <h2>{t('Who gets the next RM10?','Siapakah yang patut menerima RM10 seterusnya?')}</h2>
 <p>{t('Three fictional rescues. Change their age or trial counts to see where a match could help. No money moves.','Cuba ubah umur atau bilangan derma bagi tiga haiwan rekaan ini. Lihat bagaimana cadangan penajaan berubah. Tiada wang sebenar dipindahkan.')}</p>
 <section className="choices">{Object.keys(audiences).map((m,i)=><button key={m} aria-pressed={mode===m} onClick={()=>{edit(defaults(m));change(m)}}>{t(['Vet demand','Food demand','No lift','Adverse'][i],['Rawatan','Makanan','Tiada kesan','Kesan negatif'][i])}</button>)}</section>
 <p>{t('Simulated trials per animal. Enter equal visitor counts per arm, then gifts without and with a match.','Bagi setiap haiwan, tetapkan bilangan pelawat yang sama untuk kedua-dua kumpulan. Kemudian masukkan bilangan derma tanpa padanan dan dengan padanan.')}</p>
 {profiles.map((row,i)=><section className="candidate" key={i}>
 <h3><PetFace kind={row[0]}/>{names[i]}<small>{t(['Food','Vet care','Foster care'][i],['Makanan','Rawatan','Jagaan'][i])}</small></h3>
 {row.map((v,j)=>{
 const changeOne=e=>{change('');edit(profiles.map((x,k)=>k===i?x.map((y,l)=>l===j?e.target.value:y):x))}
 return <label key={j}>{t(['Species','Age (mo)','Per arm','Without','With'][j],['Spesies','Umur (bulan)','Pelawat setiap kumpulan','Tanpa padanan','Dengan padanan'][j])}
 {j===0?<select value={v} onChange={changeOne}><option value="cat">{t('Cat','Kucing')}</option><option value="dog">{t('Dog','Anjing')}</option></select>:<input type="number" value={v} onChange={changeOne}/>}</label>})}
 <label>{t('100+ day risk','Risiko menunggu 100 hari atau lebih')}<strong>{scores[i]?pct(scores[i].risk):'—'}</strong></label>
 <button disabled={blocked||!ok||!scores[i]?.priority||!left||b.paused||!valid(ref,1,9999)} className={lead===i?'primary':''} onClick={()=>action('give',{id:+ref,pet:i})}>{scores[i]?.priority?t('Match RM10','Padankan RM10'):t('On hold','Dijeda')}</button>
 </section>)}
 <p className="pick" role="status">{!ok?t('Check ages (0–255 months), visitors (1–100,000) and gift counts.','Semak umur (0–255 bulan) dan bilangan pelawat (1–100,000). Bilangan derma tidak boleh melebihi bilangan pelawat.'):b.paused?t('Matching paused','Padanan dihentikan sementara'):left===0?t('Budget exhausted','Bajet telah habis'):lead<0?t('No match. Keep the budget unspent until a randomized pilot shows a clear gain.','Manfaatnya belum jelas. Jalankan percubaan secara rawak.'):t('Suggested match: ','Cadangan: ')+names[lead]+' · '+t('priority score ','skor keutamaan ')+scores[lead].priority.toFixed(4)}</p>
 <p className="guard">{t('V10 · One fixed trial, at least eight visitors per arm. One-sided Fisher p ≤ 0.01667 (three needs). The adjusted gain must exceed half a percentage point.','V10 · Satu ujian tetap dengan sekurang-kurangnya lapan pelawat setiap kumpulan. Ujian Fisher satu hala dengan p ≤ 0.01667 (tiga keperluan). Peningkatan terlaras mesti melebihi setengah mata peratusan.')} {lead>=0&&<b>{names[lead]} · {t('adjusted gain','peningkatan terlaras')} +{pct(scores[lead].floor)} · {t('wait risk','risiko menunggu')} {pct(scores[lead].risk)}</b>}</p>
 <Campaign ms={ms} t={t} eligible={!b.paused} scores={scores} profiles={profiles} announce={announce}/>
 <RoundHistory board={b} names={names} t={t} blocked={blocked} refund={id=>action('refund',{id})}/>
 <details><summary>{t('How the ranking works','Cara keutamaan ditentukan')}</summary>
 <p>{t('We start each response rate with a Beta(1,9) prior and subtract 0.84 posterior standard deviations from the estimated gain. We divide by the probability of a gift under matching and weight the result by 0.75 plus a quarter of historical waiting risk. This heuristic cannot guarantee a lift.','Kadar respons bermula dengan taburan Beta(1,9). Kami menolak 0.84 sisihan piawai daripada anggaran peningkatan sebelum membahagikannya dengan kebarangkalian menerima derma apabila padanan ditawarkan. Pemberat ialah 0.75 ditambah satu perempat risiko menunggu. Kaedah ini tidak menjamin peningkatan.')}</p>
 <p>{pet.n.toLocaleString('en-US')}{t(' single animals · ',' haiwan · ')}{pet.groups}{t(' rescue accounts · grouped AUC ',' akaun penyelamat · AUC berkumpulan ')}{pet.auc.toFixed(3)} ({pet.auc_ci.map(x=>x.toFixed(3)).join(' – ')}){t(' · age alone ',' · umur sahaja ')}{pet.age_auc.toFixed(3)}{t('. Waiting time cannot predict whether someone will give.','. Tempoh menunggu tidak dapat meramalkan derma seseorang.')}</p></details>
 <section id="ledger">
 <h3>{t('Sponsor balance','Baki penaja')}</h3>
 <progress value={spent} max={b.cap}/>
 <section className="metrics">{[left,spent,spent,spent*2].map((v,i)=><strong key={i}><small>{t(['Available','Donors','Matched','Total'][i],['Baki','Penderma','Penaja','Jumlah'][i])}</small>RM{v}</strong>)}</section>
 <section className="choices">
 <label>{t('Gift reference (1–9999)','Rujukan (1–9999)')}<input type="number" value={ref} onChange={e=>num(e.target.value)}/></label>
 <button onClick={()=>num(Math.min(9999,Math.max(0,...b.rows.map(r=>r.id))+1))}>{t('Next reference','Rujukan seterusnya')}</button>
 <button disabled={blocked} onClick={()=>action('pause')}>{b.paused?t('Resume','Sambung semula'):t('Pause','Hentikan sementara')}</button>
 <button onClick={()=>action('read')} disabled={blocked}>{t('Refresh','Muat semula')}</button>
 <a className="under" download="matchpaws-demo.csv" href={'data:text/csv;charset=utf-8,'+encodeURIComponent(rows.join('\n'))}>{t('Export CSV','Eksport CSV')}</a>
 </section>
 <p role="status" className="pick">{msg?display(msg,ms):t('One RM10 match per reference. Reuse a number to test duplicate protection.','Setiap nombor rujukan hanya boleh digunakan sekali untuk padanan RM10. Cuba gunakan semula nombor yang sama untuk melihat cara sistem menghalang padanan berganda.')}</p>
 {b.rows.slice(-5).reverse().map(r=><section className="line" key={r.id}><b>#{r.id} · {names[r.pet]}</b>{r.refund?t('Reversed','Dibatalkan'):<><strong>RM10 + RM10</strong><button disabled={blocked} onClick={()=>action('refund',{id:r.id})}>{t('Refund','Batalkan padanan')}</button></>}</section>)}
 <details><summary>{t('Start another budget or plan monthly support','Bajet baharu atau sokongan bulanan')}</summary>
 <section className="choices"><label>{t('Monthly RM','RM sebulan')}<input type="number" value={cap} onChange={e=>limit(e.target.value)}/></label><label>{t('Months','Bulan')}<input type="number" value={months} onChange={e=>term(e.target.value)}/></label>
 <strong>{valid(cap,10,3000)&&+cap%10===0&&valid(months,1,12)?'RM'+cap*months+' / '+months+t(' mo',' bulan'):'RM10–3000 × 1–12'}</strong>
 <button disabled={blocked||!valid(cap,10,3000)||+cap%10!==0} onClick={()=>{if(window.confirm(t('Clear this practice round? Export first.','Padam pusingan ini? Eksport dahulu.'))){action('new',{cap:+cap});num(1)}}}>{t('Clear round & set monthly cap','Padam rekod pusingan ini dan tetapkan had bulanan')}</button></section></details>
 <small>{api?t('Server rehearsal. Use fictional data only. Each session lasts up to six hours. Reset clears the board. No payments.','Gunakan data rekaan sahaja. Sesi simulasi ini berlangsung sehingga enam jam. Menetapkan semula simulasi akan memadamkan rekod. Tiada bayaran dikenakan.'):t('Rehearsal only. A new round clears this ledger. Export first. Browser records can be edited locally. No identity or payment verification.','Ini cuma simulasi. Eksport rekod terlebih dahulu kerana pusingan baharu akan memadamkan rekod semasa. Rekod dalam pelayar boleh diubah. Identiti dan bayaran tidak disahkan.')}</small>
 </section>
 <details id="proof"><summary>{t('Adaptive trial results · 300 runs per audience','Keputusan percubaan adaptif · 300 simulasi setiap kumpulan')}</summary>
 <p>{t('Separate simulated pilots, then 1,000 new visits with RM300 per policy. Weak evidence means no offer. Intervals show paired 95% uncertainty in the simulated mean versus no offer. Figures show donor RM without sponsor money.','Selepas simulasi awal berasingan, setiap strategi menerima 1,000 lawatan baharu dan RM300. Tiada tawaran jika bukti lemah. Julat 95% menunjukkan ketidakpastian purata simulasi berbanding tanpa tawaran. Angka menunjukkan derma dalam RM tanpa dana penaja.')}</p>
 <section className="scroll"><table><thead><tr><th>{t('Audience','Kumpulan')}</th><th>{t('None','Tiada')}</th><th>{t('Random','Rawak')}</th><th>V5</th><th>V6</th><th>Δ RM (95%)</th><th>{t('Skipped','Dilangkau')}</th></tr></thead><tbody>{['Stable','Shifted','Flat','Adverse'].map(m=><tr key={m}><td>{display(m,ms)}</td>{[0,1,5,6].map(i=><td key={i}>{trials[m].donor[i]}</td>)}<td>{trials[m].delta_vs_none} ({trials[m].mean_ci.join(' … ')})</td><td>{trials[m].fallback}/300</td></tr>)}</tbody></table></section></details>
 <details id="history"><summary>{t('Real donor evidence · 1:1 matching','Data penderma sebenar · padanan 1:1')}</summary>
 <p>{t('US mailing experiment, held-out data. These groups describe past donors. They do not set animal priorities.','Eksperimen surat di AS menggunakan data ujian yang diasingkan. Data ini menerangkan corak derma terdahulu dan tidak digunakan untuk memilih haiwan.')}</p>
 <label>{t('Months since last gift','Tempoh sejak derma terakhir')}<select value={segment} onChange={e=>pick(+e.target.value)}>{field.segments.map((s,i)=><option key={s.key} value={i}>{ms?s.label.replace('months','bulan'):s.label}</option>)}</select></label>
 <p>{t('Change per letter USD ','Perubahan purata derma bagi setiap surat: USD ')}{group.test.usd_delta.toFixed(3)}{t(' · 95% interval ',' · julat 95% ')}{group.test.usd_ci.map(v=>v.toFixed(3)).join(t(' to ',' hingga '))}{t('. Best training segment versus random on held-out letters: USD ','. Perbezaan antara kumpulan terbaik daripada data latihan dengan kumpulan rawak dalam data ujian: USD ')}{field.vs_random.usd_delta.toFixed(3)} ({field.vs_random.usd_ci.map(v=>v.toFixed(3)).join(t(' to ',' hingga '))}).</p>
 <p>{t('Separate outreach question, using the same study’s control arm. With room to contact 20%, response in the ranked group was ','Analisis berasingan menggunakan kumpulan kawalan kajian yang sama. Jika hanya 20% penderma boleh dihubungi, kadar respons bagi mereka yang dipilih mengikut skor ialah ')}{pct(outreach.top_rate)}{t(' versus ',' berbanding ')}{pct(outreach.random_rate)}{t(' under random selection. This measures past responses, not gains from sending a letter.',' untuk pemilihan rawak. Ini mengukur respons lalu, bukan kesan menghantar surat.')}</p></details>
 </section>
}