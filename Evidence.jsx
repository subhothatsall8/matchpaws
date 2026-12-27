import React,{useState} from 'react'
import results from './scenarios.json'

export default function Evidence(){
 const [scenario,setScenario]=useState('Stable')
 const [cost,setCost]=useState('5')
 const r=results[scenario]
 const advice=r.range[0]>0?'Test vet care in a small trial':r.range[1]<0?'Pause vet care targeting':'Keep the simpler random offer'
 const valid=cost!=='' && Number(cost)>=0 && Number(cost)<=10000
 return <aside>
 <small>Earlier fixed strategy · simulated campaigns</small>
 <h2>What if donor behavior changes?</h2>
 <p>Each monthly simulation assumes 1,000 active users with one visit each. The model targets vet care until the RM300 sponsor budget runs out.</p>
 <label>Audience<select value={scenario} onChange={e=>setScenario(e.target.value)}>{Object.keys(results).map(k=><option key={k}>{k}</option>)}</select></label>
 <label>Hosting (RM per month)<input type="number" min="0" max="10000" step="any" value={cost} onChange={e=>setCost(e.target.value)}/></label>
 <p>{scenario==='Stable'?'Donors respond most to a match for vet care.':scenario==='Shifted'?'Donors now prefer food. The model keeps offering a match for vet care.':'Only the sponsor adds money. Donors give the same amount either way.'}</p>
 <div className="scroll"><table><caption>Average RM across 300 simulated campaigns</caption>
 <thead><tr><th>Offer</th><th>Donors</th><th>Sponsor</th><th>Net</th></tr></thead>
 <tbody>{['None','Random','Model'].map((n,i)=><tr key={n}><th>{n}</th><td>{r.donor[i].toFixed(2)}</td><td>{r.sponsor[i].toFixed(2)}</td><td>{valid?(r.donor[i]+r.sponsor[i]-Number(cost)).toFixed(2):'—'}</td></tr>)}</tbody></table></div>
 <p role="status">{valid?'Net adds sponsor funds and deducts hosting. Local scoring costs RM0 in API fees. Fees and staff time are excluded.':'Enter hosting between RM0 and RM10,000.'}</p>
 <section className="decision" aria-live="polite">
 <strong>{advice}</strong>
 <p>{r.delta===0?'Donors gave the same amount as with random matching':'Donors gave RM'+Math.abs(r.delta).toFixed(2)+(r.delta>0?' more':' less')+' than with random matching'}.</p>
 <p>Middle 90% of simulated differences: RM{r.range[0].toFixed(2)} to RM{r.range[1].toFixed(2)}.</p>
 <details><summary>Why this suggestion?</summary><p>Compare donor gifts under both policies in the same simulated campaigns. If the middle 90% of differences are positive, try a small pilot. If that range is entirely negative, pause. Otherwise keep random offers. This rule illustrates a decision under assumptions, not a prediction of shelter revenue.</p></details>
 </section></aside>
}



