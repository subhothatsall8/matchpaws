import {Decision} from './Release.jsx'
import {Animal,Thanks,Lab} from './V9.jsx'
import {estimate} from './v9rules.mjs'
import pet from './pet.json'
import {pilotSize,proportionInterval} from './pilot.mjs'
import manifest from './manifest.json'
import React,{useState} from 'react'
import {initial,totals,transact,expire} from './campaign.mjs'
import trials from './adaptive.json'
import validation from './validation.json'

const csv=s=>'data:text/csv;charset=utf-8,'+encodeURIComponent(s)
const today=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Kuala_Lumpur'})
const fmt=n=>'RM'+n.toFixed(2)
import {Appeal,Results} from './Insights.jsx'
const storeKey='mp11:'+location.pathname
const blank=()=>({id:'MP-'+crypto.randomUUID().slice(0,8),name:'Luna',need:1,goal:500,cap:100,date:'',pilot:0,approved:true,verified:true,allowed:-1,urgent:'routine',history:null})
function restore(){
 try{const saved=JSON.parse(localStorage.getItem(storeKey));if(saved?.form&&saved?.book?.rows)return saved}catch{}
 return {form:blank(),book:initial(),rev:0}
}
const encoded=o=>btoa(unescape(encodeURIComponent(JSON.stringify(o))))
export default function Campaign({ms,t,eligible,scores,profiles,announce}){
 const [snap,sync]=useState(restore)
 const {book,form,rev}=snap
 const {id,name,need,goal,cap,date,pilot,approved,verified}=form
 const [img,image]=useState(''),[ref,number]=useState(1),[notice,say]=useState(''),[paste,put]=useState(()=>location.hash.startsWith('#appeal=')?location.hash.slice(8):'')
 const [durable,storage]=useState(!!navigator.locks)
 const [busy,wait]=useState(false)
 const change=(key,v)=>sync(prev=>{
  const f={...prev.form,[key]:v}
  if(['need','name'].includes(key)&&prev.form[key]!==v&&f.history){f.history=[...f.history.slice(0,2),0,0,0];f.origin=null;f.reset=true}
  if(key==='history'){f.origin=null;f.reset=false}
  if(key==='scoped'){f.history=v.h;f.origin=v.scope;f.reset=false;delete f.scoped}
  return {...prev,form:f}
 })
 const row=form.history||profiles[need]
 const score=form.origin&&form.origin.expires<today()?null:estimate(row,pet)
 const [images,gallery]=useState([])
 const code=encoded([id,name.toWellFormed?.()??name,need,+goal,+cap,date])
 const title=v=>change('name',v),setNeed=v=>change('need',v),target=v=>change('goal',v),budget=v=>change('cap',v),deadline=v=>change('date',v)
 function load(){
   try{
    const [source,n,i,g,c,d]=JSON.parse(decodeURIComponent(escape(atob(paste.trim().split(/#appeal=|demo /).pop()))))
    if(typeof source!=='string'||typeof n!=='string'||n.length>45||!n.trim()||/[<>\p{Cc}]/u.test(n)||![0,1,2].includes(i)||!integer(g,10,1000000)||!integer(c,10,3000)||typeof d!=='string'||d&&!/^\d{4}-\d{2}-\d{2}$/.test(d))throw Error()
    sync({...snap,form:{...blank(),name:n,goal:g,cap:c,need:i,date:d,approved:false,verified:false}})
    image('');gallery([]);say('loaded')
   }catch{say('invalid')}
 }
 React.useEffect(()=>{
   const receive=e=>{if(e.key===storeKey&&e.newValue){sync(JSON.parse(e.newValue));image('');gallery([]);say('shared')}}
   window.addEventListener('storage',receive)
   return ()=>window.removeEventListener('storage',receive)
 },[])
 const net=+cap-Number(pilot)
 async function act(type,reference){
  if(busy)return
  wait(true)
  const save=()=>{
   if(durable){
    const current=restore()
    if(current.rev!==rev){sync(current);say('shared');return}
   }
   let next={form,book:expire(book,net,+goal,Date.now()),rev:rev+1}
   let status='ok'
   if(type==='clear'){next={...next,form:blank(),book:initial()};number(1);image('');gallery([])}
   else if(type!=='save'&&type!=='expire'){
    const safe='"'+(/^[=+@-]/.test(name.trim())?"'":"")+name.trim().replaceAll('"','""')+'"'
    const result=transact(next.book,type,+reference,net,!closed&&(!form.origin||form.origin.expires>=today())&&(!date||date>=today()),safe,Date.now(),+goal,
       [id,id+'-01','SP-01',['food','vet','foster'][need],'V11',...row,score?.risk,score?.floor,pilot])
    next.book=result.state
    if(type==='reserve'&&!result.error&&!form.history)next.form={...form,history:[...row]}
    status=result.error||'ok'
   }
   if(durable)try{localStorage.setItem(storeKey,JSON.stringify(next))}catch{storage(false)}
   sync(next);say(status)
  }
  try{if(durable)await navigator.locks.request(storeKey,save);else save()}catch(error){console.error(error);say('invalid')}finally{wait(false)}
 }
 React.useEffect(()=>{
  if(!book.rows.some(r=>r.state==='pending'))return
  const timer=setInterval(()=>{if(book.rows.some(r=>r.state==='pending'&&Date.now()-r.at>=900000))act('expire')},5000)
  return ()=>clearInterval(timer)
 })
 const [scenario,choose]=useState('Stable'),[fee,charge]=useState(2),[hosting,cost]=useState(5)
 const [participants,count]=useState(''),[done,finish]=useState(''),[understood,read]=useState('')
 const [base,baseline]=useState('5'),[targetRate,goalRate]=useState('7')
 const plan=pilotSize(base,targetRate)
 const modelNames=t({age:'Age only',lookup:'Age and species',logistic:'Logistic regression',forest:'Random forest',boost:'Gradient boosting'},{age:'Umur sahaja',lookup:'Umur dan spesies',logistic:'Regresi logistik',forest:'Hutan rawak',boost:'Penggalakan kecerunan'})
 const integer=(x,lo,hi)=>x!==''&&Number.isInteger(+x)&&+x>=lo&&+x<=hi
 const valid=integer(pilot,0,+cap)&&name.trim()&&!/[<>\p{Cc}\p{Cf}]/u.test(name)&&integer(goal,10,1000000)&&integer(cap,10,3000)&&+cap%10===0&&(!date||date>=today())
 const locked=book.rows.length>0||busy
 const {pending,donor,matched}=totals(book.rows)
 const balance=net-matched-pending
 const closed=!valid||(+form.allowed!==-1&&+form.allowed!==need)||!approved||!verified||!eligible||!(score?.priority>0)||2*(matched+pending)>=+goal
 const offer=closed?0:Math.max(0,Math.min(10,balance,+goal/2-matched-pending))
 React.useEffect(()=>announce({name,need,goal,offer,raised:2*donor,pending:2*pending,img}),[name,need,goal,offer,donor,pending,img])
 const labels={expired:t('Expired','Tamat tempoh'),shared:t('Updated in another tab. Review before retrying.','Dikemas kini dalam tab lain. Semak dahulu.'),local:t('Storage unavailable. Retry in this tab.','Storan tidak tersedia. Cuba lagi dalam tab ini.'),loaded:t('Template loaded. Review the pledge.','Templat dimuatkan. Semak ikrar.'),
 pending:t('Pending','Menunggu'),confirmed:t('Confirmed','Disahkan'),partial:t('Partly refunded','Sebahagian dikembalikan'),refunded:t('Refunded','Dikembalikan'),failed:t('Failed','Gagal'),
 reserve:t('Reserve RM10','Tempah RM10'),confirm:t('Confirm gift','Sahkan derma'),fail:t('Mark failed','Tandakan gagal'),partialAction:t('Refund RM5','Pulangkan RM5'),refund:t('Refund balance','Pulangkan baki'),
 cap:t('Insufficient sponsor balance.','Baki penaja tidak mencukupi.'),duplicate:t('Reference already used.','Rujukan sudah digunakan.'),invalid:t('Check the reference or status.','Semak rujukan atau status.'),limit:t('Too many attempts. Wait ten seconds or start a new campaign.','Terlalu banyak cubaan. Tunggu sepuluh saat atau mulakan kempen baharu.'),stopped:t('No new offers.','Tiada tawaran baharu.'),ok:t('Practice ledger updated.','Rekod simulasi dikemas kini.'),photo:t('Choose up to three JPEG or PNG images under 2 MB each.','Pilih sehingga tiga foto JPEG atau PNG, setiap satu di bawah 2 MB.')}
 const names=t(['Food','Vet care','Foster care'],['Makanan','Rawatan veterinar','Jagaan sementara'])
 const trial=trials[scenario],gain=trial.delta_vs_none,spend=trial.spend[6]
 const priced=hosting!==''&&fee!==''&&+hosting>=0&&+hosting<=10000&&+fee>=0&&+fee<=100
 const report=['utc,reference,campaign,beneficiary,sponsor,need,model,species,months,arm,without,with,risk,lower_bound,pilot_rm,appeal,status,receipt_net_rm,donor_rm,matched_rm,reserved_rm,available_rm',...book.events.map(e=>e.join(','))].join('\n')
 const [copy,setCopy]=useState(false)
 const sample=integer(participants,1,10000)&&integer(done,0,+participants)&&integer(understood,0,+participants)
 return <section id="campaign" className="campaign">
 <small>01 / {t('Shelter · separate practice budget','Pusat perlindungan · bajet simulasi berasingan')}</small>
 <h2>{t('Plan a rescue campaign','Rancang kempen bantuan')}</h2>
 <p>{t('Build a fictional appeal. Choose an example or enter your own trial counts. This independent ledger never charges a donor or changes the practice round.','Bina kempen rekaan. Pilih contoh atau masukkan data ujian sendiri. Rekod ini berasingan dan tiada wang sebenar dipindahkan.')}</p>
 <nav className="choices workflow" aria-label={t('Campaign steps','Langkah kempen')}>{['shelter','pledge','gift','review'].map((k,i)=><a key={k} href={'#'+k}>{t(['1 Shelter','2 Sponsor','3 Donor','4 Review'],['1 Pusat','2 Penaja','3 Penderma','4 Semakan'])[i]}</a>)}</nav>
 <details><summary>{t('Guided rehearsal','Panduan simulasi')}</summary><p>{t('Use a fictional name. Check the expense and sponsor pledge. Reserve a gift, confirm it, then try a refund and export the report. The selected need uses the matching trial row above.','Gunakan nama rekaan. Semak perbelanjaan dan ikrar. Tempah dan sahkan derma, kemudian cuba bayaran balik dan eksport laporan. Keperluan yang dipilih menggunakan baris ujian yang sepadan di atas.')}</p></details>
 <small>{id} · {t('Beneficiary','Penerima')} {id}-01 · {durable?t('Local draft · shared when supported','Draf setempat · dikongsi jika disokong'):t('This tab only','Tab ini sahaja')}</small>
 <h3 id="shelter">{t('Shelter · describe the expense','Pusat perlindungan · nyatakan perbelanjaan')}</h3>
 <details><summary>{t('Import a campaign template','Import templat kempen')}</summary><label>{t('Paste a code','Tampal kod')}<input value={paste} onChange={e=>put(e.target.value)}/></label><button disabled={locked} onClick={load}>{t('Import as draft','Import sebagai draf')}</button></details>
 <section className="choices">
 <label>{t('Campaign name','Nama kempen')}<input disabled={locked} value={name} maxLength={45} onChange={e=>title(e.target.value)}/></label>
 <label>{t('Need','Keperluan')}<select value={need} disabled={locked} onChange={e=>setNeed(+e.target.value)}>{names.map((n,i)=><option value={i} key={i}>{n}</option>)}</select></label>
 <label>{t('Goal (RM)','Sasaran (RM)')}<input type="number" value={goal} disabled={locked} onChange={e=>target(e.target.value)}/></label>
 <label>{t('Pledge (RM)','Ikrar (RM)')}<input type="number" step="10" value={cap} disabled={locked} onChange={e=>budget(e.target.value)}/></label>
 <label>{t('Deadline · MYT','Tarikh akhir · MYT')}<input type="date" min={today()} disabled={locked} value={date} onChange={e=>deadline(e.target.value)}/></label>
 <label>{t('Optional photo · local only','Foto pilihan · peranti ini sahaja')}<input type="file" multiple accept="image/png,image/jpeg" onChange={async e=>{
 const files=Array.from(e.target.files);if(!files.length)return
 if(files.length>3||files.some(f=>!['image/png','image/jpeg'].includes(f.type)||f.size>=2000000))return say('photo')
 try{
 const photos=await Promise.all(files.map(f=>new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>{const pic=new Image();pic.onload=()=>resolve(r.result);pic.onerror=reject;pic.src=r.result};r.onerror=reject;r.readAsDataURL(f)})))
 gallery(photos);image(photos[0]);say('')
 }catch{say('photo')}
 }}/></label></section>
 <Decision {...{t,row,score,form}}/>
 {form.reset&&<p role='alert'>{t('Trial cleared. Enter evidence for this rescue and expense.','Data ujian dipadam. Masukkan bukti bagi haiwan dan perbelanjaan ini.')}</p>}<Animal key={form.id} {...{t,form,change,locked,row,score,images,selectImage:image}}/>
 <h3 id="pledge">{t('Sponsor · SP-01','Penaja · SP-01')}</h3>
 <section className="choices">
 <label>{t('Pilot already spent (RM)','Belanja rintis (RM)')}<input type="number" min="0" disabled={locked} value={pilot} onChange={e=>change('pilot',e.target.value)}/></label>
 <label>{t('Expense review','Semakan belanja')}<select disabled={locked} value={+verified} onChange={e=>change('verified',!!+e.target.value)}><option value="0">{t('Pending','Menunggu')}</option><option value="1">{t('Checked in demo','Disemak dalam demo')}</option></select></label>
 <label>{t('Sponsor decision','Keputusan penaja')}<select value={+approved} onChange={e=>change('approved',!!+e.target.value)}><option value="0">{t('Pause','Jeda')}</option><option value="1">{t('Approve','Luluskan')}</option></select></label>
 <button disabled={!valid||busy} onClick={()=>act('save')}>{t('Save draft locally','Simpan draf setempat')}</button></section>
 <p hidden={!!form.history}>{t('Profile from the selected trial','Profil daripada ujian terpilih')} · {profiles[need][0]==='cat'?t('Cat','Kucing'):t('Dog','Anjing')} · {profiles[need][1]} {t('months','bulan')} · <a className="under" href="#sponsor">{t('Edit trial inputs','Ubah input ujian')}</a></p>
 <p>{t('Care timeline','Garis masa penjagaan')} · {verified?t('Expense reviewed','Kos disemak'):t('Awaiting review','Menunggu semakan')} → {+goal>0&&donor*2>=+goal?t('Funding complete','Dana mencukupi'):t('Funding in progress','Dana sedang dikumpul')} → {t('Care outcome unverified','Hasil penjagaan belum disahkan')}</p>
 <p>{t('Funding gap','Kekurangan dana')} {fmt(Math.max(0,goal-2*donor))} · {date?t('Days left','Baki hari')+' '+Math.max(0,Math.round((Date.parse(date)-Date.parse(today()))/86400000)):t('Open timeline','Tempoh terbuka')}</p>
 <p>{t('V11 · Trial for','V11 · Ujian untuk')} {names[need]} · {t('Lower estimate','Anggaran bawah')} {score?(100*score.floor).toFixed(2)+'%':'—'} · {t('wait risk','risiko menunggu')} {score?(100*score.risk).toFixed(1)+'%':'—'} · {t('Available','Baki')} {fmt(balance)}</p>
 <small>{t('Illustrative historical trial. Enter any pilot cost charged to this pledge. No identity or expense is verified externally. Drafts exclude photos.','Contoh ujian terdahulu. Masukkan kos rintis daripada ikrar ini. Tiada pengesahan luar bagi identiti atau perbelanjaan. Foto tidak disimpan dalam draf.')}</small>
 {img&&<img alt={name} src={img}/>}
 {!valid?<p role="alert">{t('Check name, goal, deadline, pilot cost and pledge (RM10–3,000 in tens).','Semak nama, sasaran, tarikh akhir, kos rintis dan ikrar (RM10–3,000 dalam gandaan sepuluh).')}</p>:<>
 <h3>{name} · {names[need]}</h3><progress aria-label={t('Goal progress','Kemajuan kempen')} max={goal} value={Math.min(+goal,donor+matched)}/>
 <p>{fmt(donor+matched)} / {fmt(+goal)} · {date||t('No deadline','Tiada tarikh akhir')}</p>
 <button onClick={()=>setCopy(!copy)}>{t('Shareable summary','Ringkasan untuk dikongsi')}</button>
 {copy&&<Appeal {...{t,name,goal,id,paid:2*donor,amount:offer,need:names[need],code}}/>}{copy&&<p className="pick">{t('Simulation only','Simulasi sahaja')} · {name} · {names[need]} · {fmt(donor+matched)} / {fmt(+goal)} · {date}</p>}</>}
 <section className="giftDesk" id="gift"><small>{t('Donor desk','Ruang penderma')}</small><h3>{name} · {names[need]}</h3>
 <section className="giftSplit">{[offer,offer,2*offer].map((n,i)=><strong key={i}><small>{t(['Your gift','Sponsor match','Total support'],['Derma anda','Padanan penaja','Jumlah bantuan'])[i]}</small>{fmt(n)}</strong>)}</section>
 <p>{t('Simulation only. No money moves. Pending matches expire in 15 minutes.','Simulasi sahaja. Tiada wang dipindahkan. Tempahan tamat selepas 15 minit.')}</p>
 <h3>{t('Try a gift','Cuba menderma')}</h3>
 <p>{t('Reserve a match, then confirm or fail the simulated receipt. Refunds reduce both gifts equally. Existing commitments can settle after a pause.','Tempah padanan dan sahkan derma atau tandakan sebagai gagal. Bayaran balik mengurangkan kedua-dua sumbangan secara sama rata. Tempahan sedia ada masih boleh diselesaikan.')}</p>
 <section className="choices"><label>{t('Receipt number','Nombor resit')}<input type="number" value={ref} onChange={e=>number(e.target.value)}/></label>
 <button className="primary" disabled={busy||closed||balance<=0} onClick={()=>act('reserve',ref)}>{offer>0&&offer<10?t('Reserve ','Tempah ')+fmt(offer):labels.reserve}</button>
 <button onClick={()=>number(Math.max(0,...book.rows.map(r=>r.id))+1)}>{t('Next receipt','Resit seterusnya')}</button>
 <button onClick={()=>{if(window.confirm(t('Erase this campaign ledger? Download it first.','Padam rekod kempen ini? Muat turun dahulu.'))){act('clear')}}}>{t('Clear ledger','Padam rekod')}</button></section>
 <p role="status">{!closed&&balance<=0?labels.cap+' ':''}{(closed?labels.stopped+(2*(matched+pending)>=+goal?pending?t(' Waiting for receipt confirmation.',' Menunggu pengesahan resit.'):t(' Goal covered.',' Sasaran dipenuhi.'):!approved||!verified?t(' Review approvals.',' Semak kelulusan.'):t(' Review the trial and campaign.',' Semak ujian dan kempen.'))+' ':'')+(labels[notice]||'')}</p>
 {book.rows.map(r=><section className="choices receiptRow" key={r.id}><strong>#{r.id} · {labels[r.state]} · RM{r.paid}</strong>
 {(r.state==='pending'?['confirm','fail']:r.state==='confirmed'?(r.paid>5?['partial','refund']:['refund']):r.state==='partial'?['refund']:[]).map(k=><button key={k} disabled={busy} onClick={()=>act(k,r.id)}>{labels[k==='partial'?'partialAction':k]}</button>)}</section>)}
 <Thanks {...{t,name,id,donor,goal,matched}}/>
 </section><section className="report" id="review">
 <h3>{t('Sponsor statement','Penyata penaja')} · {name}</h3>
 <small>{t('Simulation only. No verified funds.','Simulasi sahaja. Tiada dana yang disahkan.')}</small>
 <section className="statement">{[donor,matched,pending,balance].map((v,i)=><strong key={i}><small>{t(['Donors','Matched','Reserved','Available'],['Derma','Padanan','Ditempah','Baki'])[i]}</small>{fmt(v)}</strong>)}</section>
 <p>{t('Receipts','Resit')}: {book.rows.length} · {t('Refunded donor funds','Derma dikembalikan')}: {fmt(book.rows.reduce((a,r)=>a+(r.state==='partial'?5:r.state==='refunded'?r.amount:0),0))}</p>
 <a download="campaign.csv" className="under" href={csv(report)}>{t('Download audit CSV','Muat turun CSV audit')}</a> <button onClick={()=>window.print()}>{t('Print / Save PDF','Cetak / Simpan PDF')}</button>
 <p>{id} · SP-01 · {names[need]} · {t('Pilot','Rintis')} {fmt(+pilot)} · {t('Settled receipts','Resit diselesaikan')} {book.rows.filter(r=>r.paid).length} · {t('Pledge used','Ikrar digunakan')} {cap>0?((+pilot+matched)/cap*100).toFixed(1):0}%</p>
 <small>{t('Review repeated references and bursts. Local controls cannot verify identities.','Semak rujukan berulang dan aktiviti mendadak. Kawalan setempat tidak dapat mengesahkan identiti.')}</small>
 <Lab t={t}/>
 <h3>{t('Earlier stress test · V8','Ujian terdahulu · V8')}</h3>
 <Results {...{t,fee,hosting}}/>
 <h3>{t('What could a match add?','Apakah manfaat padanan?')}</h3>
 <p>{t('Legacy benchmark excluding pilot costs per 1,000 visits with a RM300 cap, separate from the ledger. Sponsor cash is excluded from donor uplift.','Penanda aras lama tanpa kos rintis bagi 1,000 lawatan dengan had RM300. Kenaikan derma tidak termasuk dana penaja.')}</p>
 <section className="choices">
 <label>{t('Scenario','Senario')}<select value={scenario} onChange={e=>choose(e.target.value)}>{['Stable','Shifted','Flat','Adverse'].map((k,i)=><option value={k} key={k}>{t(['Stable','Shifted','Flat','Adverse'],['Stabil','Berubah','Tiada perubahan','Negatif'])[i]}</option>)}</select></label>
 <label>{t('Hosting RM / month','Pengehosan RM / bulan')}<input type="number" value={hosting} onChange={e=>cost(e.target.value)}/></label>
 <label>{t('Fees %','Caj %')}<input type="number" value={fee} onChange={e=>charge(e.target.value)}/></label></section>
 {priced?<><p>{t('Extra donor RM per RM1 matched','Derma tambahan bagi setiap RM1 padanan')} · {spend?(gain/spend).toFixed(2):'—'} · Δ {fmt(gain)} · 95% [{trial.mean_ci.join(', ')}]</p>
 <section className="scroll"><table><thead><tr>{t(['Users','Sponsor','Fees','Net','Break-even gross'],['Pengguna','Penaja','Caj','Bersih','Kutipan pulang modal']).map(h=><th key={h}>{h}</th>)}</tr></thead>
 <tbody>{[1,10,100].map(n=>{const gross=n*(trial.donor[6]+spend);return <tr key={n}><td>{1000*n}</td><td>{fmt(n*spend)}</td><td>{fmt(gross*fee/100)}</td><td>{fmt(gross*(1-fee/100)-hosting)}</td><td>{+fee===100?'—':fmt(hosting/(1-fee/100))}</td></tr>})}</tbody></table></section>
 <small>{t('Linear illustration only. One visit per user. Budget scales with traffic. Fees apply to all funds. Fixed hosting, RM0 inference. Staff, acquisition and bandwidth overages excluded.','Ilustrasi linear sahaja. Satu lawatan setiap pengguna. Bajet meningkat mengikut trafik. Caj dikenakan pada semua dana. Kos pengehosan tetap, inferens RM0. Kos kakitangan, pemerolehan dan lebihan trafik tidak termasuk.')}</small></>:<p role="alert">{t('Check your fees and costs.','Semak caj dan kos.')}</p>}</section>
 <details><summary>{t('Model checks and calibration','Semakan model dan penentukuran')}</summary>
 <p>{t('Historical waiting risk only. Five rescuer-separated folds. Each line compares predicted and observed risk. The app uses lookup.','Risiko menunggu berdasarkan rekod lama. Lima lipatan mengikut penyelamat. Setiap baris membandingkan ramalan dengan pemerhatian. Aplikasi menggunakan jadual rujukan.')}</p>
 <p>{t('Each fold holds out 2,313 listings. Lookup minus age AUC, paired 95% interval','Setiap kumpulan ujian mengandungi 2,313 rekod. Selang 95% berpasangan bagi beza AUC antara jadual rujukan dengan umur sahaja')} [{validation.paired_auc_gap95.join(', ')}]</p>
 <p>{t('Score fingerprint','Cap jari skor')} · {manifest.scores_sha256.slice(0,12)} · <a download="scores.json" href={'data:application/json;charset=utf-8,'+encodeURIComponent(JSON.stringify({manifest,validation},null,2))}>{t('Download model checks','Muat turun semakan model')}</a></p>
 {Object.keys(validation).filter(k=>validation[k].auc).map(k=><details key={k}><summary>{modelNames[k]} · AUC {validation[k].auc} · Brier {validation[k].brier}</summary>
 {validation[k].calibration.map(([n,p,o])=><p key={p+'-'+n}>n={n} · {Math.round(100*p)}% → {Math.round(100*o)}%<meter aria-label={t('Observed risk','Risiko yang diperhatikan')} max="1"  value={o}/></p>)}</details>)}</details>
 <details className="pilot-size"><summary>{t('Plan a randomized pilot','Rancang kajian rintis secara rawak')}</summary>
 <p>{t('How many visitors would we need to detect a change in the share who donate? Enter assumptions, not observed results.','Berapa ramaikah pelawat yang diperlukan untuk mengesan perubahan dalam peratusan penderma? Masukkan anggaran, bukan hasil sebenar.')}</p>
 <section className="fields"><label>{t('Baseline %','Kadar asal %')}<input type="number" min="1" max="98.9" step="0.1" value={base} onChange={e=>baseline(e.target.value)}/></label>
 <label>{t('Target %','Sasaran %')}<input type="number" min="1.1" max="99" step="0.1" value={targetRate} onChange={e=>goalRate(e.target.value)}/></label></section>
 <p role="status">{plan?<>{plan.size} {t('visitors per group','pelawat bagi setiap kumpulan')} · {plan.total} {t('total','keseluruhan')} · {fmt(plan.maximum)} {t('maximum pledge if all offered visitors donate RM10','ikrar maksimum jika semua penerima tawaran menderma RM10')}</>:t('Use 1–99% with a rise of at least 0.1 percentage points.','Gunakan 1–99% dengan kenaikan sekurang-kurangnya 0.1 mata peratusan.')}</p>
 <small>{t('Approximate two-sided comparison, 5% significance, 80% power. Assign unique visitors equally, one RM10 gift each at most. Secure the pledge first. Count settled gifts after refunds at a fixed cutoff. No early winner calls.','Perbandingan dua hala secara anggaran, aras keertian 5%, kuasa 80%. Bahagikan pelawat unik sama rata. Hadkan kepada satu derma RM10 seorang. Pastikan ikrar tersedia dahulu. Kira derma bersih selepas bayaran balik pada tarikh tutup. Jangan buat kesimpulan awal.')}</small></details>
 <details><summary>{t('Volunteer study · anonymous totals','Kajian sukarelawan · jumlah tanpa nama')}</summary>
 <p>{t('Ask consenting volunteers to find the match, reverse it and explain the receipt. Enter only aggregate counts. No uploads.','Minta sukarelawan yang bersetuju mencari padanan, membatalkannya dan menerangkan resit. Masukkan jumlah sahaja. Tiada muat naik.')}</p>
 <section className="choices">{[participants,done,understood].map((x,i)=><label key={i}>{t(['Volunteers','Completed','Understood'],['Sukarelawan','Selesai','Faham'])[i]}<input type="number" value={x} onChange={e=>[count,finish,read][i](e.target.value)}/></label>)}</section>
 {sample?<p>{t('Completion / comprehension','Selesai / faham')} · {Math.round(100*done/participants)}% / {Math.round(100*understood/participants)}% <br/>{t('Wilson 95% intervals','Selang Wilson 95%')} · {proportionInterval(+done,+participants)} / {proportionInterval(+understood,+participants)} <a download="study.csv"  href={csv('n,completed,understood\n'+[+participants,+done,+understood].join(','))}>CSV</a></p>:<p>{t('No valid sample yet.','Belum ada sampel yang sah.')}</p>}</details>
 </section>
}

