import {display} from './language.js'
import React,{useState} from 'react'
import results from './scenarios.json'

export default function Evidence({ms,t}){
 const [scenario,setScenario]=useState('Stable')
 const [cost,setCost]=useState('5')
 const r=results[scenario]
 const advice=r.range[0]>0?t('Test vet care in a small trial','Uji bantuan veterinar secara kecil-kecilan'):r.range[1]<0?t('Pause vet care targeting','Hentikan sementara tumpuan pada rawatan veterinar'):t('Keep the simpler random offer','Kekalkan tawaran rawak yang lebih mudah')
 const valid=cost!=='' && Number(cost)>=0 && Number(cost)<=10000
 return <aside>
 <small>{t('Earlier fixed strategy · simulated campaigns','Strategi tetap terdahulu · simulasi kempen')}</small>
 <h2>{t('What if donor behavior changes?','Bagaimana jika tingkah laku penderma berubah?')}</h2>
 <p>{t('Each monthly simulation assumes 1,000 active users with one visit each. The model targets vet care until the RM300 sponsor budget runs out.','Simulasi bulanan mengandaikan 1,000 pengguna aktif dengan satu lawatan setiap seorang. Model mengutamakan rawatan veterinar sehingga bajet penaja RM300 habis.')}</p>
 <label>{t('Audience','Kumpulan')}<select value={scenario} onChange={e=>setScenario(e.target.value)}>{Object.keys(results).map(k=><option value={k} key={k}>{display(k,ms)}</option>)}</select></label>
 <label>{t('Hosting (RM per month)','Pengehosan (RM sebulan)')}<input type="number" min="0" max="10000" step="any" value={cost} onChange={e=>setCost(e.target.value)}/></label>
 <p>{scenario==='Stable'?t('Donors respond most to a match for vet care.','Penderma paling berminat dengan padanan rawatan veterinar.'):scenario==='Shifted'?t('Donors now prefer food. The model keeps offering a match for vet care.','Penderma kini lebih berminat untuk menyumbang makanan. Model masih menawarkan padanan rawatan veterinar.'):t('Only the sponsor adds money. Donors give the same amount either way.','Hanya penaja menambah wang. Jumlah derma kekal sama.')}</p>
 <div className="scroll"><table><caption>{t('Average RM across 300 simulated campaigns','Purata RM bagi 300 simulasi kempen')}</caption>
 <thead><tr><th>{t('Offer','Tawaran')}</th><th>{t('Donors','Penderma')}</th><th>{t('Sponsor','Penaja')}</th><th>{t('Net','Bersih')}</th></tr></thead>
 <tbody>{[t('None','Tiada'),t('Random','Rawak'),'Model'].map((n,i)=><tr key={n}><th>{n}</th><td>{r.donor[i].toFixed(2)}</td><td>{r.sponsor[i].toFixed(2)}</td><td>{valid?(r.donor[i]+r.sponsor[i]-Number(cost)).toFixed(2):'—'}</td></tr>)}</tbody></table></div>
 <p role="status">{valid?t('Net adds sponsor funds and deducts hosting. Local scoring costs RM0 in API fees. Fees and staff time are excluded.','Jumlah bersih ialah jumlah derma dan sumbangan penaja selepas ditolak kos pengehosan. Kos API tempatan ialah RM0. Caj lain dan masa kakitangan tidak dikira.'):t('Enter hosting between RM0 and RM10,000.','Masukkan kos pengehosan antara RM0 hingga RM10,000.')}</p>
 <section className="decision" aria-live="polite">
 <strong>{advice}</strong>
 <p>{r.delta===0?t('Donors gave the same amount as with random matching','Jumlah derma sama dengan padanan rawak'):t('Donors gave RM','Jumlah derma RM')+Math.abs(r.delta).toFixed(2)+(r.delta>0?t(' more',' lebih banyak'):t(' less',' kurang'))+t(' than with random matching',' berbanding padanan rawak')}.</p>
 <p>{t('Middle 90% of simulated differences: RM','Julat bagi 90% perbezaan simulasi selepas mengecualikan 5% di setiap hujung: RM')}{r.range[0].toFixed(2)}{t(' to RM',' hingga RM')}{r.range[1].toFixed(2)}.</p>
 <details><summary>{t('Why this suggestion?','Mengapa cadangan ini diberikan?')}</summary><p>{t('Compare donor gifts under both policies in the same simulated campaigns. If the middle 90% of differences are positive, try a small pilot. If that range is entirely negative, pause. Otherwise keep random offers. This rule illustrates a decision under assumptions, not a prediction of shelter revenue.','Bandingkan derma bagi dua strategi dalam kempen simulasi yang sama. Ketepikan 5% perbezaan terendah dan 5% tertinggi. Jika semua perbezaan yang tinggal positif, mulakan percubaan kecil. Jika semuanya negatif, hentikan strategi itu buat sementara waktu. Jika julat merangkumi sifar, kekalkan tawaran rawak. Ini panduan berdasarkan andaian, bukan ramalan hasil pusat perlindungan.')}</p></details>
 </section></aside>
}



