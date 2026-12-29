import React,{useState} from 'react'
import {auditRound,auditCSV} from './audit.mjs'

export default function RoundHistory({board,names,t,refund,blocked}){
 const [query,search]=useState(''),[limit,more]=useState(10)
 const report=auditRound(board)
 if(!report.ok)return <p role="alert">{t('Check this ledger before reporting. References or balances conflict.','Semak rujukan dan baki sebelum melapor.')}</p>
 const {net,events,used,balance,tie}=report
 const matches=events.slice().reverse().filter(e=>!query||String(e.id)===query)
 const active=new Set(board.rows.filter(r=>!r.refund).map(r=>r.id))
 return <details className="roundReport">
  <summary>{t('Review matches and refunds','Semak padanan dan pembatalan')} ({events.length})</summary>
  <p>{t('Simulated sponsor funds','Dana penaja dalam simulasi')} · RM{board.cap} − RM{used} = <strong>RM{balance} {t('left','berbaki')}</strong></p>
  <section className="allocation" aria-label={t('Sponsor funds by pet','Dana penaja mengikut haiwan')}>
   {names.map((name,i)=><label key={name}>{name}<progress value={net[i]} max={board.cap}/><strong>RM{net[i]}</strong></label>)}
  </section>
  {!events.length?<p>{t('Match a gift to see how it changes this budget.','Padankan satu derma untuk melihat perubahan baki penaja.')}</p>:<>
   <section className="choices">
    <label>{t('Find reference','Cari rujukan')}<input type="search" inputMode="numeric" maxLength={4} value={query} placeholder={t('All','Semua')} onChange={e=>{search(e.target.value);more(10)}}/></label>
    <a className="under" download="matchpaws-events.csv" href={'data:text/csv;charset=utf-8,'+encodeURIComponent(auditCSV(report,names,board.cap))}>{t('Export all events','Eksport semua transaksi')}</a>
   </section>
   <small>{t('Newest first. Balances cover the whole round. Simulated gifts only.','Terkini dahulu. Baki untuk seluruh pusingan. Simulasi sahaja.')}</small>
   {tie&&<p>{t('Some timestamps coincide. Intermediate balances are hidden.','Beberapa transaksi direkodkan pada masa yang sama. Baki antara transaksi tersebut tidak dipaparkan.')}</p>}
   {!matches.length&&<p role="status">{t('No matching reference in this round.','Nombor rujukan ini tidak ditemui dalam pusingan semasa.')}</p>}
   {matches.slice(0,limit).map(e=><section className="eventRow" key={e.id+':'+e.change}>
    <section><strong>#{e.id} · {names[e.pet]}</strong><small>{new Date(e.time).toISOString().replace('T',' ').slice(0,19)} UTC</small></section>
    <section>{e.change<0?t('Matched −RM10','Padanan −RM10'):t('Refunded +RM10','Kredit dikembalikan +RM10')}{!tie&&<small>RM{e.left} {t('left','berbaki')}</small>}</section>
    {e.change<0&&active.has(e.id)&&<button disabled={blocked} onClick={()=>refund(e.id)}>{t('Refund','Batalkan padanan')} #{e.id}</button>}
   </section>)}
   {matches.length>limit&&<button onClick={()=>more(limit+10)}>{t('Show older events','Lihat transaksi terdahulu')}</button>}
  </>}
 </details>
}
