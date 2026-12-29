import React,{useState} from 'react'
import data from './v10.json'
import {portfolio} from './v10/portfolio.mjs'
const money=x=>'RM'+x.toFixed(2), pct=x=>(100*x).toFixed(1)+'%'
const steps=portfolio()
export function Decision({t,row,score,form}){
 const [proof,setProof]=useState('')
 const grant=10*Math.floor(Math.max(0,+form.cap-(+form.pilot||0))/50)
 return <div className="why10"><details><summary>{t('Why this decision?','Mengapa keputusan ini dibuat?')}</summary>
 {!score?t('Check the trial inputs.','Semak input ujian.'): <>
 <p>{t('Estimated response change','Anggaran perubahan kadar respons')} {pct(score.gain)} · {t('Wait risk','Risiko menunggu')} {pct(score.risk)} · Fisher p = {score.pValue.toPrecision(3)}</p>
 <p>{score.priority?t('Trial passes. The pledge, expense and remaining goal still limit this offer.','Ujian lulus. Tawaran masih tertakluk pada ikrar, jenis perbelanjaan dan baki sasaran.'):t('Pause automatic matching. Use a separate randomized pilot only with consent. Maximum pilot allowance','Hentikan padanan automatik. Jalankan ujian rintis rawak berasingan hanya dengan persetujuan. Had rintis')} {!score.priority&&money(+form.pilot?0:grant)}</p>
 <p>{t('One fixed randomized comparison per need. Use p ≤ 0.05/3 and adjusted gain above 0.5 percentage points. Repeated checks invalidate this protection. A p-value is not the probability of success.','Satu perbandingan rawak tetap bagi setiap keperluan. Gunakan p ≤ 0.05/3 dan peningkatan terlaras melebihi 0.5 mata peratusan. Semakan berulang menjejaskan perlindungan ini. Nilai p bukan kebarangkalian kejayaan.')}</p></>}
 </details><label>{t('Optional expense evidence · fictional PDF or image, up to 2 MB, local only','Bukti perbelanjaan pilihan · PDF atau imej rekaan sehingga 2 MB, pada peranti sahaja')}<input type="file" accept="application/pdf,image/jpeg,image/png" onChange={e=>{let f=e.target.files[0];setProof(!f?'':f.size>0&&f.size<=2000000&&['application/pdf','image/jpeg','image/png'].includes(f.type)?f.name:null)}}/></label>
 {proof!==''&&<small role="status">{proof===null?t('Unsupported or empty file.','Fail kosong atau tidak disokong.'):proof+' · '+t('Not verified or saved','Belum disahkan atau disimpan')}</small>}</div>
}
export function Evidence({t}){
 const [cap,C]=useState(250),[h,H]=useState(120),[k,K]=useState('uplift'),[users,U]=useState(1000),[fee,F]=useState(2),[ops,O]=useState(5),[mode,M]=useState('protected'),[step,S]=useState(0)
 const rows=data.rows.filter(x=>x.cap===cap&&x.h===h),a=rows.find(x=>x.rule==='protected'),b=rows.find(x=>x.rule===k),r=rows.find(x=>x.rule===mode)
 const keys=['protected','explore','uplift','random','all','prior','wait','noRisk']
 const names=t(['Protected','Pilot if paused','Uplift only','Random','All offers','V9','Wait only','Without wait risk'],['Terlindung','Rintis jika ditangguh','Peningkatan sahaja','Rawak','Semua tawaran','V9','Masa menunggu sahaja','Tanpa risiko menunggu'])
 const label=x=>names[keys.indexOf(x)]
 const limits=Number.isFinite(ops)&&ops>=0&&ops<=1000000&&Number.isFinite(fee)&&fee>=0&&fee<=100
 const margin=(r.lift-(r.lift+r.cost)*fee/100)*users/1000
 const p=steps[step]
 const [objective,setObjective]=useState('safety')
 const pick=objective==='safety'?a:rows.reduce((x,y)=>y.net[0]>x.net[0]?y:x)
 return <section className="trial10" id="proof10">
 <small>{t('V10 · Evidence lab · simulation','V10 · Makmal bukti · simulasi')}</small>
 <h2>{t('What does a match add?','Berapakah tambahan hasil padanan?')}</h2>
 <p>{t('Same 1,000 visits per run. Five thousand runs per setting. A fixed trial has 20 visitors per arm plus the history below. Past trial costs excluded.','1,000 lawatan yang sama bagi setiap simulasi. Lima ribu simulasi bagi setiap tetapan. Setiap kumpulan mempunyai 20 pelawat serta data terdahulu di bawah. Kos ujian lalu tidak diambil kira.')}</p>
 <div className="inputs10">{[[t('Sponsor limit','Had penaja'),cap,C,[50,100,250,500,1000]],[t('Prior visitors per arm','Pelawat terdahulu setiap kumpulan'),h,H,[0,120]],[t('Compare against','Bandingkan dengan'),k,K,keys.slice(1)]].map(([title,x,set,opts])=><label key={opts[0]}>{title}<select value={x} onChange={e=>set(typeof x==='number'?+e.target.value:e.target.value)}>{opts.map(o=><option key={o} value={o}>{typeof o==='string'?label(o):o}</option>)}</select></label>)}</div>
 <div className="inputs10"><label>{t('Sponsor objective','Matlamat penaja')}<select value={objective} onChange={e=>setObjective(e.target.value)}><option value="safety">{t('Require trial evidence','Perlu bukti ujian')}</option><option value="funds">{t('Highest simulated net gain','Hasil bersih simulasi tertinggi')}</option></select></label>
 <p>{t('Suggested for this grid only','Cadangan untuk simulasi ini sahaja')} · <b>{label(pick.rule)}</b><br/>{t('Campaigns still require evidence.','Kempen masih memerlukan bukti.')}</p></div>
 <div className="inputs10 results10">{[a,b].map(x=><div key={x.rule}><strong>{label(x.rule)}</strong><h3>{money(x.net[0])}</h3>
 {t('Net donor lift · 95% interval','Pertambahan derma bersih · julat 95%')} {x.net.slice(1).map(money).join(' – ')}
 <p>{t('Spent','Dibelanjakan')} {money(x.cost)} · {t('Unused','Baki')} {money(cap-x.cost)}<br/>{t('Gain per RM1 spent','Tambahan bagi setiap RM1')} {money(x.lift/x.cost)}<br/>{t('Loss frequency','Kekerapan kerugian')} {pct(x.loss)} · {t('Worst 5% mean','Purata 5% terburuk')} {money(x.tail)}</p></div>)}</div>
 <p>{t('Protected minus alternative at the same limit, after 2% fees','Perbezaan hasil terlindung berbanding pilihan lain pada had yang sama selepas caj 2%')} <b>{money(b.diff[0])}</b> ({b.diff.slice(1).map(money).join(' – ')})</p>
 <details><summary>{t('Equal spend & uncertainty','Perbelanjaan setara dan ketidakpastian')}</summary><p>{t('Stop both at the smaller realized spend per run. Average shared spend','Hentikan kedua-duanya pada jumlah perbelanjaan sebenar yang lebih rendah. Purata perbelanjaan bersama')} {money(b.shared)} · {t('Positive overlap','Pertindihan positif')} {pct(b.overlap)} · {t('Net difference','Perbezaan bersih')} {money(b.equal[0])} ({b.equal.slice(1).map(money).join(' – ')})</p>
 <p>{t('Pilot if paused randomly offers a match to half of visitors up to 20% of the cap when the protected rule holds back. It is a simulation only.','Jika padanan ditangguhkan, simulasi rintis menawarkan padanan secara rawak kepada separuh daripada pelawat sehingga 20% daripada had. Ini hanya simulasi.')}</p>
 <p>{t('Zero overlap counts as zero. Retrospective selection can bias this diagnostic. Intervals describe simulated means only. With no true effect at 10% response and 60 per arm, the three-need false alarm rate fell from 41.57% to 2.53% under independent trials.','Tiada pertindihan dikira sebagai sifar. Pemilihan selepas ujian boleh menyebabkan berat sebelah. Julat hanya merujuk kepada purata simulasi. Tanpa kesan sebenar pada kadar respons 10% dan 60 orang setiap kumpulan, kadar isyarat palsu bagi tiga keperluan turun daripada 41.57% kepada 2.53% dalam ujian bebas.')}</p>
 <a download="v10.json" href={'data:application/json;charset=utf-8,'+encodeURIComponent(JSON.stringify(data))}>{t('Download the full comparison','Muat turun perbandingan penuh')}</a></details>
 <details id="cost10"><summary>{t('Monthly sponsor return & costs','Pulangan penaja dan kos bulanan')}</summary>
 <div className="inputs10"><label>{t('Policy','Dasar')}<select value={mode} onChange={e=>M(e.target.value)}>{keys.map(x=><option key={x} value={x}>{label(x)}</option>)}</select></label><label>{t('Monthly visits','Lawatan bulanan')}<select value={users} onChange={e=>U(+e.target.value)}>{[100,1000,100000].map(x=><option key={x}>{x}</option>)}</select></label>
 {[[t('Fees %','Caj %'),fee,F,100],[t('All monthly overhead (RM)','Jumlah kos operasi bulanan (RM)'),ops,O,1000000]].map(([title,x,set,max])=><label key={max}>{title}<input type="number" min="0" max={max} step="any" value={Number.isNaN(x)?'':x} onChange={e=>set(e.target.valueAsNumber)}/></label>)}</div>
 <output>{limits?t('Net donor gain','Pertambahan derma bersih')+' '+money(margin-ops)+' · '+t('Including sponsor','Termasuk penaja')+' '+money(margin-ops+r.cost*users/1000)+' · '+t('Break-even overhead','Kos operasi pulang modal')+' '+money(margin):t('Check fees and costs.','Semak caj dan kos.')}</output>
 <p>{t('Monthly sensitivity at half, expected and double donor lift, with sponsor spend fixed','Anggaran bulanan jika pertambahan derma separuh, seperti dijangka atau dua kali ganda dengan perbelanjaan penaja tetap')} · {limits?[.5,1,2].map(z=>money((r.lift*z*(1-fee/100)-r.cost*fee/100)*users/1000-ops)).join(' / '):'—'}</p>
 <p>{t('Linear projection with proportional pledges. Allow for hosting, storage, acquisition, verification and labour. Inference runs locally. Prices are assumptions.','Unjuran linear dengan ikrar berkadar. Ambil kira pengehosan, storan, pemerolehan penderma, pengesahan dan tenaga kerja. Model berjalan pada peranti. Harga ialah anggaran.')}</p></details>
 <details><summary>{t('Shared sponsor ledger','Lejar penaja bersama')}</summary><p>{t('Two sponsors, RM20 each across two campaigns. Committed balances include reservations.','Dua penaja, RM20 setiap seorang untuk dua kempen. Baki komitmen termasuk tempahan.')}</p>
 <input aria-label={t('Event number','Nombor peristiwa')} type="range" min="0" max="9" value={step} onChange={e=>S(+e.target.value)}/>
 <p>{step+1}/10 · {p[0]==='FOOD'?t('Food','Makanan'):t('Vet','Rawatan')} · {p[1]} · {t(p[2],{withdraw:'tarik balik',reserve:'tempah',refund:'bayar balik',confirm:'sahkan'}[p[2]])} · {t(p[3],{ok:'berjaya',withdraw:'ditarik balik',stale:'luput',blocked:'disekat'}[p[3]])}<br/> SP-01 RM{p[4]} · SP-02 RM{p[5]}</p></details>
 </section>
}
export default function Release({t,appeal}){
 const [role,R]=useState(0)
 const nav=t(['Donor','Sponsor','Rescuer','Judge mode','Evidence lab'],['Penderma','Penaja','Penyelamat','Mod juri','Makmal bukti'])
 const links=[['gift','review'],['sponsor','proof10','review'],['campaign','pledge','gift'],['campaign','sponsor','gift','review','proof10'],['proof10','evaluation']]
 const text={gift:t('Try a gift','Cuba menderma'),review:t('Check receipts','Semak resit'),sponsor:t('Compare needs','Bandingkan keperluan'),campaign:t('Create a rescue','Cipta kempen'),pledge:t('Set limits','Tetapkan had'),proof10:nav[4],evaluation:t('V9 archive','Arkib V9')}
 return <div className="routes10"><small>MatchPaws · V11 / V10 Fisher · {t('Offline demo','Demo luar talian')}</small>
 <div className="roles10">{nav.map((x,i)=><button key={i} aria-pressed={role===i} onClick={()=>R(i)}>{x}</button>)}</div>
 <p>{role===0?<>{appeal.name} · {money(+appeal.raised)} / {money(+appeal.goal)} · {appeal.offer>0?t('Give','Derma')+' '+money(appeal.offer)+' → '+money(2*appeal.offer):t('Matching paused','Padanan ditangguh')}</>:t(['','Compare spending before you commit.','Describe the need, attach a sample receipt and check the pledge.','Enter Rafi, switch to Food demand, confirm a gift, retry its receipt and refund it. Then compare budgets.','Explore measured trade-offs.'],['','Bandingkan perbelanjaan sebelum membuat komitmen.','Nyatakan keperluan, lampirkan contoh resit dan semak ikrar.','Masukkan Rafi, pilih permintaan makanan, sahkan derma, cuba semula resit dan buat bayaran balik. Kemudian bandingkan bajet.','Terokai hasil perbandingan.'])[role]}</p>
 <div className="roles10">{links[role].map((id,i)=><a key={id} href={'#'+id}>{i+1}. {text[id]} ↗</a>)}</div>
 </div>
}
