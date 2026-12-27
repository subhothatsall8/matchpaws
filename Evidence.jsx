import React,{useState} from 'react'
import results from './scenarios.json'

export default function Evidence(){
 const [scenario,setScenario]=useState('Stable')
 const [cost,setCost]=useState('5')
 const r=results[scenario]
 const valid=cost!=='' && Number(cost)>=0 && Number(cost)<=10000
 return <aside>
 <small>SPONSOR LAB / 02 · SYNTHETIC</small>
 <h2>What if donor behavior changes?</h2>
 <p>Separate from the gifts above. Each simulation starts with 1,000 visitors and a RM300 sponsor limit. The model always targets vet care.</p>
 <label>Audience<select value={scenario} onChange={e=>setScenario(e.target.value)}>{Object.keys(results).map(k=><option key={k}>{k}</option>)}</select></label>
 <label>Hosting RM per 1,000<input type="number" min="0" max="10000" step="any" value={cost} onChange={e=>setCost(e.target.value)}/></label>
 <p>{scenario==='Stable'?'Vet care responds most to matching.':scenario==='Shifted'?'Food now responds most. Pause targeting and retest.':'Matching changes no donor decisions. Sponsor cash alone raises the total.'}</p>
 <div className="scroll"><table><caption>Average RM across 300 simulated campaigns</caption>
 <thead><tr><th>Offer</th><th>Donors</th><th>Sponsor</th><th>Net</th></tr></thead>
 <tbody>{['None','Random','Model'].map((n,i)=><tr key={n}><th>{n}</th><td>{r.donor[i].toFixed(2)}</td><td>{r.sponsor[i].toFixed(2)}</td><td>{valid?(r.donor[i]+r.sponsor[i]-Number(cost)).toFixed(2):'—'}</td></tr>)}</tbody></table></div>
 <p role="status">{valid?'Net subtracts assumed hosting only. Browser inference has no API fee. Payment fees and labor excluded.':'Enter hosting between RM0 and RM10,000.'}</p>
 <strong>Model vs random · donor difference RM{r.delta.toFixed(2)}</strong>
 <p>Middle 90% of paired differences: RM{r.range[0]} to RM{r.range[1]}. Simulated variation, not a forecast.</p>
 </aside>
}
