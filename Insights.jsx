import phase from './premium/phase.json'
import React,{useState,useMemo} from 'react'
import QR from './v8/qr.mjs'
import stress from './stress.json'

export function Appeal({t,name,need,goal,id,paid,amount,code}){
 const data=location.protocol==='file:'?'MatchPaws demo '+code:location.href.split('#')[0]+'#appeal='+code
 const card=useMemo(()=>{
   const q=new QR(0,1)
   q.addData(data);q.make()
   const size=q.getModuleCount(),c=document.createElement('canvas')
   c.width=1000;c.height=650
   const g=c.getContext('2d')
   g.fillStyle='rgb(22,25,23)';g.fillRect(0,0,1000,650)
   g.fillStyle='rgb(255,187,104)';g.font='bold 31px sans-serif'
   g.fillText('MatchPaws  /  '+id,48,75)
   g.font='bold 52px sans-serif';g.fillStyle='white';g.fillText(name,48,178,485)
   g.font='34px sans-serif';g.fillText(need,48,235,475)
   g.fillText('RM'+paid+' / RM'+goal,48,318)
   g.fillStyle='rgb(255,187,104)';g.fillText('RM'+amount+' + RM'+amount,48,395)
   g.font='24px sans-serif'
   g.fillText(t('Practice only · No payment','Simulasi sahaja · Tiada bayaran'),48,523)
   g.fillText(t('Scan for a campaign template','Imbas untuk templat kempen'),48,575)
   const unit=Math.floor(425/(size+8))
   g.fillStyle='white';g.fillRect(545,105,(size+8)*unit,(size+8)*unit)
   g.fillStyle='black'
   for(let i=0;i<size;i++)for(let j=0;j<size;j++)if(q.isDark(i,j))g.fillRect(545+(4+j)*unit,105+(4+i)*unit,unit,unit)
   return c.toDataURL()
 },[data,paid,amount,need,id,name,goal,t])
 return <section><img src={card} alt={t('Share card with QR code','Kad perkongsian dengan kod QR')}/>
 <p>{t('Import this fictional template into another copy. No balances or payments transfer.','Import templat rekaan ini ke salinan lain. Baki dan bayaran tidak dipindahkan.')}</p>
 <label>{t('Campaign link or offline code','Pautan kempen atau kod luar talian')}<input readOnly value={data} onFocus={e=>e.target.select()}/></label>
 <a href={card} download={id+'.png'}>{t('Save sharing card','Simpan kad perkongsian')}</a></section>
}

export function Results({t,fee,hosting}){
 const [index,select]=useState(2),[staff,labor]=useState('0'),[acq,spend]=useState('0')
 const s=stress.grid[index],m=stress.mail
 const cases=t(['Stable','Shift','Flat','Adverse','Rare gifts','Fatigue','Refund shock','Uneven traffic','Cold start','Mixed'],['Stabil','Perubahan','Tiada kesan','Negatif','Derma jarang','Keletihan','Bayaran balik tinggi','Trafik tidak sekata','Tanpa sejarah','Bercampur'])
 const labels=t(['No offer','Random','Vet','All','Wait risk','Uplift','Combined','Adaptive','Oracle¹'],['Tiada tawaran','Rawak','Rawatan','Semua','Risiko menunggu','Peningkatan','Gabungan','Adaptif','Ideal¹'])
 return <section id="benchmark">
 <h3>{t('One budget from the first visitor','Satu bajet sejak pelawat pertama')}</h3>
 <p>{t('10,000 paired simulations · 50 cases · 200 runs each. Learning rules use up to half the pledge for pilot matches. Other rules keep the full pledge for the last 400 visitors.','10,000 simulasi berpasangan · 50 situasi · 200 ulangan setiap satu. Kaedah pembelajaran menggunakan sehingga separuh ikrar untuk kajian rintis. Kaedah lain menyimpan seluruh ikrar untuk 400 pelawat terakhir.')}</p>
 <section className="choices"><label>{t('Stress case','Situasi ujian')}<select value={Math.floor(index/5)} onChange={e=>select(5*+e.target.value+index%5)}>{cases.map((x,i)=><option value={i} key={i}>{x}</option>)}</select></label>
 <label>{t('Total cap','Had keseluruhan')}<select value={index%5} onChange={e=>select(index-index%5 + +e.target.value)}>{[100,200,300,500,1000].map((x,i)=><option key={i} value={i}>RM{x}</option>)}</select></label></section>
 <p>{t('Combined · additional donor RM','Gabungan · derma tambahan (RM)')} {s.combined.delta} · 95% [{s.combined.ci.join(', ')}]</p>
 <details><summary>{t('How much came after the pilot?','Berapakah hasil selepas kajian rintis?')}</summary>
 <p>{t('Across '+phase.runs.toLocaleString('en-US')+' simulations, the combined rule used a match after the pilot in '+phase.selected+' runs. Of the average RM'+phase.total+' in extra donor funds, RM'+phase.pilot+' came during exploration and RM'+phase.after+' afterwards. The selected case below can differ.','Dalam '+phase.runs.toLocaleString('en-US')+' simulasi, kaedah gabungan menggunakan padanan selepas kajian rintis sebanyak '+phase.selected+' kali. Daripada purata RM'+phase.total+' derma tambahan, RM'+phase.pilot+' diperoleh semasa rintis dan RM'+phase.after+' selepasnya. Hasil bagi situasi di bawah mungkin berbeza.')}</p></details>
 <figure className="budgetChart">
 <figcaption>{t('Where the sponsor money goes','Penggunaan wang penaja')}</figcaption>
 <section className="chartKey"><small>{t('Pilot','Rintis')}</small><small>{t('After pilot','Selepas rintis')}</small><small>{t('Unused','Tidak digunakan')}</small></section>
 {['combined','universal'].map((k,i)=><section key={k}>
 <strong>{labels[i?3:6]} <b>RM{s[k].spend.toFixed(2)}</b></strong>
 <section className="moneyBar" aria-hidden="true"><i style={{width:(100*s[k].pilot/s.cap)+'%'}}/><i style={{width:(100*(s[k].spend-s[k].pilot)/s.cap)+'%'}}/></section>
 </section>)}
 <small>{t('Combined rule','Kaedah gabungan')} · {t('Pilot','Rintis')} RM{s.combined.pilot.toFixed(2)} · {t('After pilot','Selepas rintis')} RM{(s.combined.spend-s.combined.pilot).toFixed(2)} · {t('Unused','Tidak digunakan')} RM{(s.cap-s.combined.spend).toFixed(2)}</small>
 <p aria-live="polite">{s.combined.spend===s.combined.pilot?t('No sponsor funds were spent after the pilot in this case.','Tiada dana penaja digunakan selepas kajian rintis dalam situasi ini.'):t('These averages include the cost of learning which offers to make.','Purata ini termasuk kos untuk mengenal pasti tawaran yang sesuai.')}</p>
 </figure>
 <section className="scroll" aria-label={t('Policy comparison','Perbandingan kaedah')} tabIndex={0}><table><thead><tr>{t(['Rule','Extra RM','Pilot','Spent¹','Welfare²','Loss / 200'],['Kaedah','Tambahan RM','Rintis','Belanja¹','Kebajikan²','Rugi / 200']).map(x=><th key={x}>{x}</th>)}</tr></thead>
 <tbody>{['none','random','vet','universal','welfare','uplift','combined','adaptive','oracle'].map((k,i)=><tr key={k}><td>{labels[i]}</td>{['delta','pilot','spend','welfare','loss'].map(v=><td key={v}>{s[k][v]??'—'}</td>)}</tr>)}</tbody></table></section>
 <small>{t('¹ Spend includes pilot. Oracle knows future outcomes after the same pilot. ² Matched RM weighted by historical waiting risk, a proxy. Loss counts runs below no offer.','¹ Belanja termasuk rintis. Kaedah ideal mengetahui hasil selepas rintis. ² RM padanan berwajaran risiko menunggu, sekadar proksi. Rugi ialah bilangan ulangan di bawah hasil tanpa tawaran.')}</small>
 <h3>{t('Does targeting help?','Adakah penyasaran membantu?')}</h3>
 <p>{t('US mail · 27,820 letters. Cross-fitted effect in percentage points','Surat AS · 27,820 surat. Anggaran kesan dalam mata peratusan')} {m.ate_pp} · 95% [{m.interval_pp.join(', ')}] · Qini {m.qini_area_above_random}. {t('The interval includes zero. Recency did not beat random targeting.','Selang merangkumi sifar. Penyasaran mengikut tempoh sejak derma terakhir tidak mengatasi pemilihan rawak.')}</p>
 <section className="choices">{[staff,acq].map((v,i)=><label key={i}>{t(['Staff + upkeep (RM)','Acquisition + bandwidth (RM)'],['Staf dan penyelenggaraan (RM)','Pemerolehan dan lebar jalur (RM)'])[i]}<input type="number" min="0" value={v} onChange={e=>[labor,spend][i](e.target.value)}/></label>)}</section>
 <p role="status">{[staff,acq,fee,hosting].every(v=>v!==''&&+v>=0&&+v<=100000)&&fee<=100?t('Additional donor funds after fees and fixed costs per 1,000 visits','Derma tambahan selepas caj dan kos tetap bagi 1,000 lawatan')+' · RM'+(s.combined.delta-(s.combined.delta+s.combined.spend)*fee/100-hosting-staff-acq).toFixed(2):t('Check cost assumptions.','Semak anggaran kos.')}</p>
 <a href={'data:application/json,'+encodeURIComponent(JSON.stringify(stress))} download="stress.json">{t('Download all 50 comparisons','Muat turun semua 50 perbandingan')}</a>
 </section>
}
