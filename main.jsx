import Studio from './Studio.jsx'
import '@astryxdesign/core/reset.css'
import '@astryxdesign/core/astryx.css'
import {Theme} from '@astryxdesign/core/theme'
import {Button} from '@astryxdesign/core/Button'
import {HStack,VStack} from '@astryxdesign/core/Layout'
import {themes,defaultThemeSlug} from './src/astryx-themes'
import '@fontsource/instrument-serif/latin-400.css'
import '@fontsource-variable/geist'
import {Basket} from '@lucasmarkes/hairline/react'
import Milo from './Milo.jsx'
import './tokens.css'
import './base.css'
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
function Study(){
 const [pool,setPool]=useState(false)
 const arm=pool?study:study.one_to_one
 const sample=pool?study.match:arm
 const usd=x=>x.toFixed(3)
 const rate=x=>(x.rate*100).toFixed(2)+'%'
 return <section className="study" id="research">
 <small>50,083 letters sent to past donors</small>
 <h2>Did a match bring in more donors?</h2>
 <p>In a US study, Karlan and List randomly assigned donors to receive letters with or without a matching offer.</p>
 <div className="tabs">{['1:1 match','All match ratios'].map((label,i)=><button key={label} aria-pressed={pool===!!i} onClick={()=>setPool(!!i)}>{label}</button>)}</div>
 <div className="compare" aria-live="polite"><div>{[study.control,sample].map((a,i)=><div className="row" key={i}><b>{i?'With a match':'No match'} {rate(a)}</b> <span>{a.gifts} / {a.n.toLocaleString('en-US')}</span><div className="track"><div style={{width:a.rate*3000+'%'}}/></div></div>)}</div>
 <div><strong>{arm.extra_per_1000.toFixed(1)} extra donors per 1,000</strong><p>95% interval for the difference: {arm.ci_pp.map(x=>(x*10).toFixed(1)).join(' to ')} per 1,000.</p></div></div>
 <p className="amount"><b>Donor dollars per letter</b> {usd(study.control.usd_per_letter)} without a match, {usd(sample.usd_per_letter)} with an offer. The estimated gain was USD {usd(arm.usd_delta)} per letter (approximate 95% interval {arm.usd_ci.map(usd).join(' to ')}). That interval includes zero.</p>
 <p>{pool?'The pooled result mixes several ratios. More responses alone do not establish a revenue gain.':'The result is consistent with no change. A shelter could test the offer on a small scale first.'} This study did not compare animal needs or test Malaysian online giving.</p>
 <a href={study.source} target="_blank" rel="noreferrer">Karlan & List (2007) replication data</a>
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
 const pet=name.trim()||'a rescue cat'
 const need=['A meal','Vet care','Foster care'][needs.indexOf(match)]
 const [ms,language]=useState(false),[lite,power]=useState(!!navigator.connection?.saveData)
 const [menu,openMenu]=useState(false)
 return <main id="home"><a className="skip" href="#demo">Skip to simulator</a>

 <header><a className="brand" href="#home"><svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true" fill="currentColor"><ellipse cx="5" cy="17" rx="4" ry="5"/><ellipse cx="14" cy="9" rx="4" ry="6"/><ellipse cx="25" cy="9" rx="4" ry="6"/><ellipse cx="35" cy="17" rx="4" ry="5"/><path d="M20 17C12 17 0 35 12 35Q20 32 28 35C40 35 28 17 20 17"/></svg>MatchPaws</a>
 <button className="menu" aria-expanded={menu} aria-controls="site-nav" onClick={()=>openMenu(!menu)}>{menu?'Close':'Menu'}</button>
 <nav id="site-nav" data-open={menu} onClick={()=>openMenu(false)}><a href="#sponsor">Sponsor dashboard</a><a href="#demo">Simulator</a><a href="#research">Research</a><a href="#pilot">Shelter pilot</a></nav>
 <button className="switch" onClick={()=>language(!ms)}>{ms?"EN":"BM"}</button><button className="switch" onClick={()=>power(!lite)}>{lite?"3D":"Lite"}</button></header>
 <section className="hero"><section className="copy">
 <h1>{need} <br/>for {pet}</h1>
 <p>{ms?'Pilih siapa yang menerima padanan RM10. Simulasi sahaja.':'Three rescues. One sponsor. Where should the next RM10 go?'}</p>
 <HStack gap={3}><a className="primary" href="#sponsor">{ms?"Buka papan pemuka":"Open dashboard"}</a><a className="under" href="#demo">Try the simulator</a></HStack>
 </section>{lite?<figure className="mascot"><img src="./milo.png" alt="Milo"/></figure>:<Milo/>}</section>
 <Studio api={online?api:null} csrf={state.csrf} ms={ms}/>
 <section id="demo" tabIndex={-1} className="unit"><h2>Which gift should the sponsor match?</h2>
 <p>Pick a need before your first gift. The sponsor matches it once. No payment is taken.</p>
 <div className="controls"><label>Rescue pet<input maxLength={30} value={name} disabled={busy||locked} onChange={e=>rename(e.target.value)}/></label>
 <label>Match offer<select value={match} disabled={busy||locked} onChange={e=>choose(e.target.value)}>{needs.map(n=><option key={n}>{n}</option>)}</select></label>
 <div><b>{online?'Server ledger':'Practice mode'}</b><br/>{online?'Gifts stay in this session.':'Reload to start over.'}</div></div>
 {(invalid||error)&&<p role="alert">{error||'Enter a pet name without markup.'}</p>}
 <div className="grid">{needs.map((n,i)=><article key={n} aria-label={n} className={match===n?'active':''}>
 <h3>{n}</h3>
 <p>{['A meal for','A checkup for','Temporary care for'][i]} {pet}</p>
 <small>{match===n?(state.sponsor?'Sponsor added RM10':'Sponsor adds RM10'):'No sponsor match'}</small>
 <button aria-label={(state.paid.includes(n)?'Gift recorded':'Give RM10')+' for '+n} disabled={busy||state.paid.includes(n)||invalid||(online&&!state.csrf)} onClick={()=>act(n)}>{state.paid.includes(n)?'Gift recorded':'Give RM10'}</button>
 </article>)}</div>
 <footer aria-live="polite"><dl className="receipt">
 <dt>Your gifts</dt><dd>RM{state.donor}</dd>
 <dt>Sponsor match</dt><dd>RM{state.sponsor}</dd>
 <dt>Total </dt><dd>RM{state.donor+state.sponsor}</dd></dl><Button label="Reset demo" size="lg" variant="secondary" isDisabled={busy} onClick={()=>act(null)}/></footer>
 </section>
 <section className="pilot" id="help">
 <Basket aria-label="Interactive illustration of a donation basket" className="basket" play={false}/>
 <VStack gap={4}>
 <h2>Give directly to a shelter</h2>
 <p>PAWS Malaysia explains how to donate and request a receipt on its own site. We have no partnership with PAWS. We don’t track or match those gifts.</p>
 <a className="under" href="https://www.paws.org.my/donate/" target="_blank" rel="noreferrer">Visit PAWS Malaysia</a>
 </VStack></section>
 <Study/><Evidence/>
 <section id="pilot" className="unit"><h2>Plan a shelter pilot</h2>
 <p>No shelter has signed on yet. We have no verified donations to report.</p>
 <details><summary>What the shelter controls</summary><p>The shelter keeps its own checkout and records. It approves the sponsor limit and can pause the trial at any time.</p></details>
 <a className="primary" href="./pilot.zip" download="MatchPaws-pilot.zip">Download the pilot kit</a>
 </section>
 <nav className="end"><a href="#home">Back to top</a><a href="https://github.com/subhothatsall8/matchpaws">Source</a><a href="https://www.kaggle.com/code/subhothatsall8/matchpaws-donation-matching">Kaggle notebook</a></nav>
 </main>
}
createRoot(document.getElementById('root')).render(<Theme theme={themes[defaultThemeSlug]}><App/></Theme>)


