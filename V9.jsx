import React,{useState} from 'react'
import {estimate,parseEvidence,rehearsal} from './v9rules.mjs'
import pet from './pet.json'
import data from './holdout.json'
const currency=n=>'RM'+Number(n).toFixed(2)
const file=o=>'data:application/json;charset=utf-8,'+encodeURIComponent(JSON.stringify(o,null,2))
export function Animal({t,form,change,locked,row,score,images,selectImage}){
 const [text,edit]=useState(''),[invalid,warn]=useState(false)
 const patch=(i,v)=>change('history',row.map((x,j)=>j===i?v:i<2&&j>=2?0:x))
 const day=new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Kuala_Lumpur'})
 const scope={campaign:form.id,rescue:form.name,need:['food','vet','foster'][form.need],treatment:'1:1',source:'sample',start:day,end:day,expires:day}
 const input={scope,species:row[0],months:+row[1],visitorsPerArm:+row[2],without:+row[3],withMatch:+row[4]}
 function load(){
  try{
    const {scope:r,...counts}=JSON.parse(text)
    const valid=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&new Date(d).toISOString().slice(0,10)===d
    if(!r||Object.keys(r).length!==8||['campaign','rescue','need','treatment'].some(k=>r[k]!==scope[k])||typeof r.source!=='string'||!r.source.trim()||r.source.length>60||![r.start,r.end,r.expires].every(valid)||r.start>r.end||r.end>day||r.expires<day)throw Error()
    const h=parseEvidence(JSON.stringify(counts))
    if(!estimate(h,pet))throw Error()
    change('scoped',{h,scope:r});warn(false)
  }catch{warn(true)}
 }
 return <section className="case9" id="animal">
 <small>{t('Rescue profile','Profil haiwan')} · {form.id}-01</small>
 <h3>{form.name} · {row[0]==='dog'?t('Dog','Anjing'):t('Cat','Kucing')} · {row[1]} {t('months','bulan')}</h3>
 {images.length>0&&<section className="choices gallery9">{images.map((url,i)=><button key={i} onClick={()=>selectImage(url)} aria-label={t('Feature image ','Pilih foto ')+(i+1)}><img src={url} alt=""/></button>)}</section>}
 <section className="choices">
 <label>{t('Care priority','Keutamaan penjagaan')}<select disabled={locked} value={form.urgent} onChange={e=>change('urgent',e.target.value)}><option value="routine">{t('Routine','Biasa')}</option><option value="urgent">{t('Urgent review','Semakan segera')}</option></select></label>
 <label>{t('Sponsor permits','Pilihan penaja')}<select disabled={locked} value={form.allowed} onChange={e=>change('allowed',e.target.value)}>{t(['Any expense','Food only','Vet only','Foster only'],['Semua kos','Makanan sahaja','Rawatan sahaja','Jagaan sahaja']).map((s,i)=><option key={i} value={i-1}>{s}</option>)}</select></label>
 <label>{t('Evidence source','Sumber data')}<select value={form.history?'own':'trial'} disabled={locked} onChange={e=>change('history',e.target.value==='trial'?null:[row[0],row[1],0,0,0])}><option value="trial">{t('Sponsor lab example','Contoh makmal')}</option><option value="own">{t('My campaign','Kempen saya')}</option></select></label></section>
 {form.history&&<section className="choices">
 {row.map((v,i)=><label key={i}>{t(['Animal species','Age in months','Visits per arm','Control gifts','Offer gifts'],['Spesies haiwan','Umur dalam bulan','Lawatan setiap kumpulan','Derma kawalan','Derma dengan tawaran'])[i]}
 {i===0?<select disabled={locked} value={v} onChange={e=>patch(i,e.target.value)}><option value="dog">{t('Dog','Anjing')}</option><option value="cat">{t('Cat','Kucing')}</option></select>:<input type="number" disabled={locked} value={v} min="0" onChange={e=>patch(i,e.target.value)}/>}</label>)}
 </section>}
 <p role="status">{!score?t('Check the age and gift counts.','Semak umur dan bilangan derma.'):row[2]<8?t('Cold start. Collect at least eight observations per arm before offering a match.','Data belum mencukupi. Kumpulkan sekurang-kurangnya lapan pemerhatian bagi setiap kumpulan.'):!score.priority?t('Hold the pledge. The gain or statistical evidence is insufficient.','Tangguhkan ikrar. Peningkatan atau bukti statistik belum mencukupi.'):t('Eligible on the trial evidence. Adjusted gain','Layak berdasarkan ujian. Peningkatan terlaras')+' '+(score.floor*100).toFixed(2)+'% · '+t('priority','keutamaan')+' '+score.priority.toFixed(3)}</p>
 {+form.allowed!==-1&&+form.allowed!==form.need&&<p role="alert">{t('This sponsor excludes the selected expense.','Penaja tidak menanggung kos yang dipilih.')}</p>}
 {form.urgent==='urgent'&&<p>{t('Escalate care to the shelter. Urgency never overrides the evidence or pledge.','Rujuk segera kepada pusat perlindungan. Keutamaan tidak mengatasi bukti atau had ikrar.')}</p>}
 <details><summary>{t('Import aggregate trial counts','Import data ringkasan ujian')}</summary>
 <p>{t('No personal details. Use verified counts from equally sized randomized groups. The app cannot authenticate the source.','Tanpa butiran peribadi. Gunakan bilangan yang disahkan daripada kumpulan rawak yang sama saiz. Aplikasi tidak dapat mengesahkan sumber.')}</p>
 <code>{JSON.stringify(input)}</code>
 <section className="choices"><label>{t('Trial JSON','JSON ujian')}<input disabled={locked} value={text} maxLength={500} onChange={e=>edit(e.target.value)}/></label><button disabled={locked} onClick={load}>{t('Use counts','Guna data')}</button><a download="trial.json" href={file(input)}>{t('Example file','Fail contoh')}</a></section>
 {invalid&&<p role="alert">{t('Use the five fields and scope from this campaign’s example. Check dates and counts.','Gunakan lima medan dan skop daripada contoh kempen ini. Semak tarikh dan bilangan.')}</p>}</details>
 </section>
}

export function Thanks({t,name,id,donor,goal,matched}){
 if(!donor)return null
 function card(){
  const c=document.createElement('canvas');c.width=1100;c.height=630
  const g=c.getContext('2d')
  g.fillStyle='rgb(23,62,48)';g.fillRect(0,0,1100,630)
  g.fillStyle='rgb(222,236,169)';g.font='bold 32px sans-serif';g.fillText('MatchPaws   /   '+id,65,90)
  g.fillStyle='white';g.font='70px Georgia';g.fillText(t('Thank you for helping ','Terima kasih kerana membantu ')+name,65,225,960)
  g.font='bold 86px sans-serif';g.fillText(currency(donor+matched),65,355)
  g.font='34px sans-serif';g.fillText(t('Donors + sponsor · campaign total','Penderma + penaja · jumlah kempen'),65,410)
  g.fillStyle='rgb(255,222,183)';g.fillText(t('Simulation only · No payment','Simulasi sahaja · Tiada bayaran'),65,550)
  const a=document.createElement('a');a.href=c.toDataURL();a.download=id+'-impact.png';a.click()
 }
 return <section className="thanks9" aria-live="polite"><h3>{t('Thank you for helping ','Terima kasih kerana membantu ')}{name}</h3><p>{currency(donor)} + {currency(matched)} · {Math.floor(200*donor/goal)}% {t('of this practice goal','daripada sasaran simulasi')}</p>
 <button onClick={card}>{t('Save impact card','Simpan kad impak')}</button></section>
}

export function Lab({t}){
 const [compare,select]=useState('random'),[months,period]=useState(3),[cost,charge]=useState(5),[fee,fees]=useState(2),[review,staff]=useState(0),[results,run]=useState(null)
 const base=data.policies.combined,gap=data.net_gap[compare]
 const names=['none','pilot','legacy','random','universal','welfare','uplift','fixed','thompson','combined','adaptive','oracle','full']
 const labels=t(['No offers','Pilot only','Previous gate','Random','All after pilot','Wait risk','Uplift','Vet only','Thompson','Combined','Reassess','Hindsight','All from start'],['Tiada tawaran','Rintis sahaja','Syarat lama','Rawak','Semua selepas rintis','Risiko menunggu','Peningkatan','Rawatan sahaja','Thompson','Gabungan','Nilai semula','Ideal','Semua sejak awal'])
 const valid=[months,cost,fee,review].every(x=>x!==''&&Number.isFinite(+x)&&+x>=0&&+x<=100000)&&+fee<=100&&+months>=1&&+months<=12&&Number.isInteger(+months)
 const net=base.donor[0]-(base.donor[0]+base.spend)*fee/100-cost-review
 const breakEven=fee<100?(+cost + +review + base.spend*fee/100)/(1-fee/100):null
 const summary={breakEvenDeltaRM:breakEven,extraPerSponsorRM:base.donor[0]/base.spend,simulationLossRuns:base.loss,months:+months,monthlyVisits:1000,feesPercent:+fee,hosting:+cost,operations:+review,netExtraDonorRM:+(net*months).toFixed(2),matchedRM:+(base.spend*months).toFixed(2),simulation:true}
 return <section id="evaluation" className="case9"><small>{t('V9 archive · simulated','Arkib V9 · simulasi')}</small>
 <h3>{t('After the first 120 visits','Selepas 120 lawatan pertama')}</h3>
 <p>{t('100 scenarios × 500 runs. The same visitors and pledge limits for every rule. The pilot uses at most one fifth of the pledge.','100 situasi × 500 ulangan. Pelawat dan had ikrar sama bagi setiap kaedah. Kos rintis dihadkan kepada satu perlima ikrar.')}</p>
 <section className="statement">{[base.after[0],base.spend,base.active,base.loss].map((v,i)=><strong key={i}><small>{t(['Added RM after pilot','Sponsor RM · all phases','Runs with later offers','Runs below baseline'],['Tambahan RM selepas rintis','RM penaja · semua fasa','Ulangan dengan tawaran lanjut','Ulangan di bawah asas'])[i]}</small>{v.toLocaleString('en-MY')}</strong>)}</section>
 <label>{t('Compare combined with','Bandingkan gabungan dengan')}<select value={compare} onChange={e=>select(e.target.value)}>{names.map((k,i)=>k!=='combined'&&<option key={k} value={k}>{labels[i]}</option>)}</select></label>
 <p role="status">{t('Difference in extra donor funds after 2% fees','Beza dana tambahan selepas caj 2%')} · RM{gap[0]} · 95% [{gap.slice(1).join(', ')}]</p>
 <small>{t('Negative means the alternative raised more. Intervals describe simulation means. Waiting risk is a proxy.','Nilai negatif bermakna kaedah lain mengumpul lebih banyak dana. Selang merujuk kepada purata simulasi. Risiko menunggu ialah proksi.')}</small>
 <details><summary>{t('All rules and uncertainty','Semua kaedah dan ketidakpastian')}</summary>
 <section className="scroll" tabIndex={0}><table><thead><tr>{t(['Rule','Extra RM (95%)','Spend','Welfare','Loss','Regret'],['Kaedah','Tambahan RM (95%)','Belanja','Kebajikan','Rugi','Jurang']).map(x=><th key={x}>{x}</th>)}</tr></thead>
 <tbody>{names.map((k,i)=>{const r=data.policies[k];return <tr key={k}><td>{labels[i]}</td><td>{r.donor[0]} [{r.donor.slice(1).join(', ')}]</td><td>{r.spend}</td><td>{r.welfare}</td><td>{r.loss}</td><td>{r.regret??'—'}</td></tr>})}</tbody></table></section>
 <p>{t('Regret is the RM gap to perfect foresight after the pilot. Welfare weights matched RM by historical waiting risk. No offers and all from start skip the common pilot.','Jurang ialah beza RM berbanding ramalan sempurna selepas rintis. Nilai kebajikan mengambil kira risiko menunggu. Dua kaedah tanpa rintis ialah tiada tawaran dan semua sejak awal.')}</p>
 <a download="holdout.json" href={file(data)}>{t('Export 100 cases','Eksport 100 situasi')}</a></details>
 <h3>{t('Monthly sponsorship','Tajaan bulanan')}</h3>
 <section className="choices">{[months,cost,fee,review].map((v,i)=><label key={i}>{t(['Months (1–12)','Hosting per month','Payment fee %','Review + acquisition'],['Bulan (1–12)','Pengehosan sebulan','Caj bayaran %','Semakan + pemerolehan'])[i]}<input type="number" value={v} onChange={e=>[period,charge,fees,staff][i](e.target.value)}/></label>)}</section>
 {valid?<><p>{t('1,000 visits per month · additional donor funds after incremental costs','1,000 lawatan sebulan · dana penderma tambahan selepas kos tambahan')} {currency(net*months)} · {t('Sponsor separately','Tajaan berasingan')} {currency(base.spend*months)}</p>
 <p>{t('Break-even extra donor RM per month','Derma tambahan bulanan untuk pulang modal')} · {breakEven===null?'—':currency(breakEven)} · {t('Extra per RM1 matched','Tambahan bagi setiap RM1 padanan')} {currency(base.donor[0]/base.spend)}</p>
 <small>{t('Repeats the grid average. Fees apply to both cash flows. Inference costs RM0. Assumptions are editable.','Mengulangi purata simulasi. Caj dikenakan pada kedua-dua aliran dana. Kos inferens RM0. Andaian boleh diubah.')}</small>
 <a download="forecast.json" href={file(summary)}>{t('Download forecast','Muat turun unjuran')}</a></>:<p role="alert">{t('Check the months and costs.','Semak bulan dan kos.')}</p>}
 <details><summary>{t('Two-sponsor settlement sandbox','Simulasi penyelesaian dua penaja')}</summary><p>{t('Two RM10 pledges. Replay duplicate, delayed, wrong-campaign, wrong-currency, refund and chargeback events. No live bank connection.','Dua ikrar RM10. Cuba transaksi berganda, lewat, kempen atau mata wang yang salah, bayaran balik dan pembalikan caj. Tiada sambungan bank.')}</p>
 <button onClick={()=>run(rehearsal())}>{t('Replay 17 events','Ulang 17 peristiwa')}</button>
 {results&&<p role="status">{results.checks.filter(r=>r[2]).length}/17 · {t('Matched','Dipadankan')} {currency(results.net.matched)} · <a href={file(results)} download="settlement.json">{t('Audit','Audit')}</a></p>}</details>
 </section>
}
