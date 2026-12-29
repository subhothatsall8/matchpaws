import {display} from './language.js'
import Studio from './Studio.jsx'
import '@astryxdesign/core/reset.css'
import '@astryxdesign/core/astryx.css'
import {Theme} from '@astryxdesign/core/theme'
import {Button} from '@astryxdesign/core/Button'
import {VStack} from '@astryxdesign/core/Layout'
import {themes,defaultThemeSlug} from './src/astryx-themes'
import '@fontsource/instrument-serif/latin-400.css'
import '@fontsource-variable/geist'
import {Basket} from '@lucasmarkes/hairline/react'
import Cover,{Icon} from './Cover.jsx'
import './tokens.css'
import './base.css'
import Fund from './v11/Fund.jsx'
import Release,{Evidence as Evidence10} from './Release.jsx'
import './v10/style.css'
import React,{useState,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import Evidence from './Evidence.jsx'
import study from './real.json'
import './style.css'
const needs=['Food','Vet care','Foster care']
const online=import.meta.env.VITE_LEDGER==='server'
const empty={paid:[],donor:0,sponsor:0}
async function api(action,data,csrf){
 const res=await fetch('/api/'+action,data?{method:'POST',headers:{'Content-Type':'application/json','X-CSRF-Token':csrf},body:JSON.stringify(data)}:{})
 const result=await res.json()
 if(!res.ok)throw Error(result.error||'Try reloading this page.')
 return result
}
function Study({t}){
 const [pool,setPool]=useState(false)
 const arm=pool?study:study.one_to_one
 const sample=pool?study.match:arm
 const usd=x=>x.toFixed(3)
 const rate=x=>(x.rate*100).toFixed(2)+'%'
 return <section className="study" id="research">
 <small>{t('50,083 letters sent to past donors','50,083 surat dihantar kepada penderma terdahulu')}</small>
 <h2>{t('Did a match bring in more donors?','Adakah padanan derma menarik lebih ramai penderma?')}</h2>
 <p>{t('In a US study, Karlan and List randomly assigned donors to receive letters with or without a matching offer.','Dalam kajian di Amerika Syarikat, Karlan dan List membahagikan penderma secara rawak kepada dua kumpulan. Satu kumpulan menerima surat dengan tawaran padanan derma, manakala satu lagi menerima surat tanpa tawaran itu.')}</p>
 <div className="tabs">{[t('1:1 match','Padanan 1:1'),t('All match ratios','Semua nisbah padanan')].map((label,i)=><button key={label} aria-pressed={pool===!!i} onClick={()=>setPool(!!i)}>{label}</button>)}</div>
 <div className="compare" aria-live="polite"><div>{[study.control,sample].map((a,i)=><div className="row" key={i}><b>{i?t('With a match','Dengan padanan'):t('No match','Tanpa padanan')} {rate(a)}</b> <span>{a.gifts} / {a.n.toLocaleString('en-US')}</span><div className="track"><div style={{width:a.rate*3000+'%'}}/></div></div>)}</div>
 <div><strong>{arm.extra_per_1000.toFixed(1)}{t(' extra donors per 1,000',' penderma tambahan bagi setiap 1,000')}</strong><p>{t('95% interval for the difference: ','Julat 95% bagi perbezaan: ')}{arm.ci_pp.map(x=>(x*10).toFixed(1)).join(t(' to ',' hingga '))}{t(' per 1,000.',' bagi setiap 1,000.')}</p></div></div>
 <p className="amount"><b>{t('Donor dollars per letter','Purata derma bagi setiap surat (USD)')}</b> {usd(study.control.usd_per_letter)}{t(' without a match, ',' tanpa padanan, ')}{usd(sample.usd_per_letter)}{t(' with an offer. The estimated gain was USD ',' dengan tawaran. Anggaran peningkatan ialah USD ')}{usd(arm.usd_delta)}{t(' per letter (approximate 95% interval ',' setiap surat (anggaran julat 95% ')}{arm.usd_ci.map(usd).join(t(' to ',' hingga '))}{t('). That interval includes zero.','). Julat ini merangkumi sifar.')}</p>
 <p>{pool?t('The pooled result mixes several ratios. More responses alone do not establish a revenue gain.','Keputusan gabungan merangkumi beberapa nisbah. Lebih banyak respons sahaja tidak membuktikan peningkatan hasil.'):t('The result is consistent with no change. A shelter could test the offer on a small scale first.','Keputusan ini juga boleh bermakna tawaran tersebut tidak membawa sebarang perubahan. Pusat perlindungan boleh menguji tawaran secara kecil-kecilan dahulu.')}{t(' This study did not compare animal needs or test Malaysian online giving.',' Kajian ini tidak membandingkan keperluan haiwan atau menguji derma dalam talian di Malaysia.')}</p>
 <a href={study.source} target="_blank" rel="noreferrer">{t('Karlan & List (2007) replication data','Data replikasi Karlan & List (2007)')}</a>
 </section>
}
function App(){
 const [appeal,announce]=useState({need:1,name:'Luna',offer:10,raised:0,goal:500})
 const [ms,language]=useState(false)
 const t=(en,bm)=>ms?bm:en
 useEffect(()=>{
   document.documentElement.lang=ms?'ms':'en'
   document.title=ms?'MatchPaws | Padanan derma':'MatchPaws | Rescue matching'
 },[ms])
 const [state,set]=useState(empty),[busy,wait]=useState(online),[error,warn]=useState('')
 const [name,rename]=useState('Milo'),[match,choose]=useState('Food')
 function apply(s){set(s);rename(s.name||'Milo');choose(s.match||'Food')}
 useEffect(()=>{if(online)api('state').then(apply).catch(()=>warn('Ledger unavailable. Reload before trying again.')).finally(()=>wait(false))},[])
 const locked=!!state.paid.length
 const invalid=!name.trim()||/[<>\p{Cc}\p{Cf}]/u.test(name)
 async function act(need){
  if(busy)return
  wait(true);warn('')
  try{
   if(online)apply(await api(need?'gift':'reset',need?{id:crypto.randomUUID(),match,name:name.trim(),need}:{},state.csrf))
   else if(!need)apply(empty)
   else set(old=>old.paid.includes(need)?old:{paid:[...old.paid,need],donor:old.donor+10,sponsor:match===need?10:old.sponsor})
  }catch(e){warn(e.message+' Reload to check the ledger.')}finally{wait(false)}
 }
 const pet=name.trim()||t('a rescue cat','seekor kucing yang diselamatkan')
 const need=t(['A meal','Vet care','Foster care'],['Makanan','Rawatan veterinar','Jagaan sementara'])[needs.indexOf(match)]
 const [menu,openMenu]=useState(false)
 const [back,showBack]=useState(false)
 useEffect(()=>{
   const refresh=()=>showBack(window.scrollY>window.innerHeight)
   window.addEventListener('scroll',refresh,{passive:true})
   return ()=>window.removeEventListener('scroll',refresh)
 },[])
 return <main id="home" className="grove"><a className="skip" href="#gift">{t('Skip to simulator','Langkau ke simulator')}</a>

 <header onKeyDown={e=>{if(e.key==="Escape"&&menu){openMenu(false);e.currentTarget.querySelector(".menu").focus()}}}><a className="brand" href="#home"><svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true" fill="currentColor"><ellipse cx="5" cy="17" rx="4" ry="5"/><ellipse cx="14" cy="9" rx="4" ry="6"/><ellipse cx="25" cy="9" rx="4" ry="6"/><ellipse cx="35" cy="17" rx="4" ry="5"/><path d="M20 17C12 17 0 35 12 35Q20 32 28 35C40 35 28 17 20 17"/></svg>MatchPaws</a>
 <button className="menu" aria-label={menu?t("Close","Tutup"):"Menu"} aria-expanded={menu} aria-controls="site-nav" onClick={()=>openMenu(!menu)}><Icon name={menu?'close':'menu'}/></button>
 <nav id="site-nav" data-open={menu} onClick={()=>openMenu(false)}><a href="#campaign">{t('Campaign','Kempen')}</a><a href="#sponsor">{t('Sponsor lab','Makmal penaja')}</a><a href="#demo">{t('Simulator','Simulator')}</a><a href="#research">{t('Research','Kajian')}</a><a href="#pilot">{t('Pilot kit','Kit rintis')}</a></nav>
 <select aria-label={t('Language','Bahasa')} className="locale" value={ms?'ms':'en'} onChange={e=>language(e.target.value==='ms')}>
   <option value="en" lang="en">English</option>
   <option value="ms" lang="ms">Bahasa Melayu</option>
 </select></header>
 <Cover {...{t,ms,appeal}}/>
 <Fund {...{t,ms}}/>
 <Release {...{t,ms,appeal}}/>
 <Studio announce={announce} api={online?api:null} csrf={state.csrf} ms={ms}/>
 <Evidence10 t={t}/>
 <section id="demo" tabIndex={-1} className="unit"><h2>{t('Which gift should the sponsor match?','Untuk keperluan manakah penaja patut memadankan derma anda?')}</h2>
 <p>{t('Pick a need before your first gift. The sponsor matches it once. No payment is taken.','Pilih satu keperluan sebelum menderma. Penaja akan menyumbang RM10 sekali sahaja apabila anda menderma untuk keperluan itu. Ini cuma simulasi. Tiada bayaran dikenakan.')}</p>
 <div className="controls"><label>{t('Rescue pet','Nama haiwan')}<input maxLength={30} value={name} disabled={busy||locked} onChange={e=>rename(e.target.value)}/></label>
 <label>{t('Match offer','Tawaran padanan')}<select value={match} disabled={busy||locked} onChange={e=>choose(e.target.value)}>{needs.map(n=><option key={n} value={n}>{display(n,ms)}</option>)}</select></label>
 <div><b>{online?t('Server ledger','Lejar pelayan'):t('Practice mode','Mod latihan')}</b><br/>{online?t('Gifts stay in this session.','Derma disimpan dalam sesi ini.'):t('Reload to start over.','Muat semula untuk bermula semula.')}</div></div>
 {(invalid||error)&&<p role="alert">{error?display(error,ms):t('Enter a pet name without markup.','Masukkan nama haiwan tanpa tanda < atau > atau aksara kawalan.')}</p>}
 <div className="grid">{needs.map((n,i)=><article key={n} aria-label={display(n,ms)} className={match===n?'active':''}>
 <h3>{display(n,ms)}</h3>
 <p>{t(['A meal for','A checkup for','Temporary care for'],['Makanan untuk','Pemeriksaan untuk','Jagaan sementara untuk'])[i]} {pet}</p>
 <small>{match===n?(state.sponsor?t('Sponsor added RM10','Penaja telah menyumbang RM10'):t('Sponsor adds RM10','Penaja turut menyumbang RM10')):t('No sponsor match','Tiada padanan penaja')}</small>
 <button aria-label={(state.paid.includes(n)?t('Gift recorded','Derma direkodkan'):t('Give RM10','Derma RM10'))+t(' for ',' untuk ')+display(n,ms)} disabled={busy||state.paid.includes(n)||invalid||(online&&!state.csrf)} onClick={()=>act(n)}>{state.paid.includes(n)?t('Gift recorded','Derma direkodkan'):t('Give RM10','Derma RM10')}</button>
 </article>)}</div>
 <footer aria-live="polite"><dl className="receipt">
 <dt>{t('Your gifts','Derma anda')}</dt><dd>RM{state.donor}</dd>
 <dt>{t('Sponsor match','Padanan penaja')}</dt><dd>RM{state.sponsor}</dd>
 <dt>{t('Total ','Jumlah ')}</dt><dd>RM{state.donor+state.sponsor}</dd></dl><Button label={t('Reset demo','Tetapkan semula')} size="lg" variant="secondary" isDisabled={busy} onClick={()=>{if(window.confirm(t('Reset the simulator?','Tetapkan semula simulator?')))act(null)}}/></footer>
 </section>
 <section className="pilot" id="help">
 <Basket aria-label={t('Interactive illustration of a donation basket','Ilustrasi interaktif bakul derma')} className="basket" play={false}/>
 <VStack gap={4}>
 <h2>{t('Give directly to a shelter','Derma terus kepada pusat perlindungan')}</h2>
 <p>{t('PAWS Malaysia explains how to donate and request a receipt on its own site. We have no partnership with PAWS. We don’t track or match those gifts.','Laman PAWS Malaysia menerangkan cara menderma dan meminta resit. Kami bukan rakan kongsi PAWS. Kami tidak menjejak atau memadankan derma tersebut.')}</p>
 <a className="under" href="https://www.paws.org.my/donate/" target="_blank" rel="noreferrer">{t('Visit PAWS Malaysia','Lawati PAWS Malaysia')}</a>
 </VStack></section>
 <Study t={t}/><Evidence t={t} ms={ms}/>
 <section id="pilot" className="unit"><h2>{t('Plan a shelter pilot','Rancang percubaan di pusat perlindungan')}</h2>
 <p>{t('No shelter has signed on yet. We have no verified donations to report.','Belum ada pusat perlindungan yang menyertai program ini. Belum ada derma yang disahkan.')}</p>
 <details><summary>{t('What the shelter controls','Apa yang ditentukan oleh pusat perlindungan?')}</summary><p>{t('The shelter keeps its own checkout and records. It approves the sponsor limit and can pause the trial at any time.','Pusat perlindungan mengurus pembayaran dan rekod sendiri, meluluskan had penaja dan boleh menghentikan percubaan buat sementara waktu pada bila-bila masa.')}</p></details>
 <a className="primary" href="./pilot.zip" download="MatchPaws-pilot.zip">{t('Download the pilot kit','Muat turun kit percubaan (bahasa Inggeris)')}</a>
 </section>
 <nav className="end"><a href="#home">{t('Back to top','Kembali ke atas')}</a><a href="https://github.com/subhothatsall8/matchpaws">{t('Source','Kod sumber')}</a><a href="https://www.kaggle.com/code/subhothatsall8/matchpaws-donation-matching">{t('Kaggle notebook','Buku nota Kaggle')}</a></nav>
 {back&&<a href="#home" className="backHome" aria-label={t('Return to campaign overview','Kembali ke ringkasan kempen')}><Icon name="arrow"/></a>}
 </main>
}
createRoot(document.getElementById('root')).render(<Theme theme={themes[defaultThemeSlug]}><App/></Theme>)



