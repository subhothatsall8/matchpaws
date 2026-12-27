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
function Portrait(){
 return <svg aria-hidden="true" viewBox="0 0 330 240" className="cat">
 <circle cx="170" cy="144" r="122" fill="#ffd174"/>
 <path fill="#fa9163" stroke="#242e38" strokeWidth="5" strokeLinejoin="round" d="M68 244Q41 217 58 163L38 39Q35 20 57 31L133 75Q165 66 202 75L271 27Q291 17 286 46L273 159Q295 211 265 245"/>
 <path fill="#933e36" d="M62 56L108 87L72 109ZM266 52L225 86L260 107Z"/>
 <path fill="#fff5df" d="M77 240Q70 186 112 171Q151 161 154 105Q167 84 178 107Q180 164 220 170Q259 185 254 240"/>
 <g fill="#263039"><ellipse cx="114" cy="147" rx="9" ry="14"/><ellipse cx="218" cy="147" rx="9" ry="14"/><path d="M153 175Q166 168 179 175L166 188Z"/></g>
 <path fill="none" stroke="#263039" strokeWidth="4" strokeLinecap="round" d="M166 185Q156 207 143 190M166 185Q175 208 190 190M90 179L22 169M90 190L27 204M240 179L309 169M240 190L303 204"/>
 <path fill="#ffede6" d="M27 96q-24-24-26-5t26 35q34-17 25-32t-25 2"/>
 </svg>
}
function Study(){
 const [pool,setPool]=useState(false)
 const arm=pool?study:study.one_to_one
 const sample=pool?study.match:arm
 const rate=x=>(x.rate*100).toFixed(2)+'%'
 return <section className="study" id="research">
 <small>FIELD EVIDENCE / 50,083 PRIOR DONORS</small>
 <h2>Did a match bring in more donors?</h2>
 <p>Karlan & List randomized US fundraising letters. Compare our offer with the wider experiment.</p>
 <div className="tabs">{['1:1 match','All match ratios'].map((label,i)=><button key={label} aria-pressed={pool===!!i} onClick={()=>setPool(!!i)}>{label}</button>)}</div>
 <div className="compare"><div>{[study.control,sample].map((a,i)=><div className="row" key={i}><b>{i?'Offer':'No offer'} · {rate(a)}</b> <span>{a.gifts} / {a.n.toLocaleString('en-US')}</span><div className="track"><div style={{width:a.rate*3000+'%'}}/></div></div>)}</div>
 <div><strong>{arm.extra_per_1000.toFixed(1)} extra donors per 1,000</strong><p>95% interval for the difference: {arm.ci_pp.map(x=>(x*10).toFixed(1)).join(' to ')} per 1,000.</p></div></div>
 <p>{pool?'The pooled result mixes several ratios. Do not use it to forecast a 1:1 campaign.':'The interval includes zero. Pilot the offer before committing a larger budget.'} This study did not compare animal needs or test Malaysian online giving.</p>
 <a href={study.source} target="_blank" rel="noreferrer">Karlan & List (2007) · Data source ↗</a>
 </section>
}
function App(){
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
 return <main>
 <header><b>Match<span>Paws</span></b><a href="#research">View research ↓</a></header>
 <section className="hero"><div><small>RESCUE FUND · PAYMENT SIMULATOR</small>
 <h1>Double a gift<br/>for {name.trim()||'a rescue'}.</h1>
 <p>One sponsor has RM10 to match a gift. Choose the need, then try giving. No money moves.</p></div><Portrait/></section>
 <div className="controls"><label>Rescue pet<input maxLength={30} value={name} disabled={busy||locked} onChange={e=>rename(e.target.value)}/></label>
 <label>Match offer<select value={match} disabled={busy||locked} onChange={e=>choose(e.target.value)}>{needs.map(n=><option key={n}>{n}</option>)}</select></label>
 <div><b>{online?'Server ledger':'Practice mode'}</b><br/>{online?'One match per demo session.':'Local only · Refresh clears gifts.'}</div></div>
 {(invalid||error)&&<p role="alert">{error||'Enter a pet name without markup.'}</p>}
 <div className="grid">{needs.map((n,i)=><article key={n} className={match===n?'active':''}>
 <small>{state.paid.includes(n)?'RECORDED':match===n?'2× SPONSOR MATCH':'DIRECT GIFT'}</small><h2>{n}</h2>
 <p>{['A bowl of food','A clinic visit','A temporary home'][i]}</p>
 <button disabled={busy||state.paid.includes(n)||invalid||(online&&!state.csrf)} onClick={()=>act(n)}>{state.paid.includes(n)?'Gift recorded':match===n?'Give RM10 → RM20':'Give RM10'}</button>
 </article>)}</div>
 <footer aria-live="polite"><div>Donors RM{state.donor} + Sponsor RM{state.sponsor}<h2>Total RM{state.donor+state.sponsor}</h2></div><button disabled={busy} onClick={()=>act(null)}>Reset demo</button></footer>
 <Study/><Evidence/>
 </main>
}
createRoot(document.getElementById('root')).render(<App/>)
