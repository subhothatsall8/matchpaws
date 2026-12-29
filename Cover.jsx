import React,{useState} from 'react'
import {HStack} from '@astryxdesign/core/Layout'
import Milo from './Milo.jsx'

const paths={
 arrow:'M4 12h16m-7-7 7 7-7 7',
 diagonal:'M5 19 19 5M5 5h14v14',
 heart:'M12 21 3 12C-2 5 7-1 12 6 17-1 26 5 21 12Z',
 home:'M3 10 12 3l9 7v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1zM8 21v-5a4 4 0 0 1 8 0v5',
 gift:'M3 9h18v4H3zM5 13v8h14v-8M12 9v12M12 9C2 9 4 1 8 3c2 1 4 6 4 6C22 9 20 1 16 3c-2 1-4 6-4 6Z',
 chart:'M4 4v16h17M9 16v-4m5 4V6m5 10V9',
 menu:'M3 6h18M3 12h18M3 18h18',
 close:'M5 5l14 14M19 5 5 19',
 cube:'M12 2 3 7v10l9 5 9-5V7L12 2Zm0 20V12l9-5m-9 5L3 7',
 image:'M3 4h18v16H3zM3 16l6-6 8 10m-4-5 4-4 4 4M15 8h.1',
 shield:'M12 2 3 6v5c0 5 4 9 9 11 5-2 9-6 9-11V6ZM8 12l3 3 5-6'
}
export function Icon({name,size=20}){
 return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]}/></svg>
}
export default function Cover({t,ms,appeal}){
 const [show,setShow]=useState(false)
 const {offer,raised,goal,need,name,img,pending=0}=appeal
 const open=offer>0,valid=goal>=10&&goal<=1000000
 const amount=x=>'RM'+Number(x).toLocaleString('en-MY',{maximumFractionDigits:2})
 return <>
 <section className="hero" aria-labelledby="story">
  <section className="copy">
   <small className="eyebrow"><Icon name="heart" size={17}/>{t('Featured rescue','Kisah pilihan')}</small>
   <h1 id="story">{t(['Food','Vet care','Foster care'],['Makanan','Rawatan','Jagaan'])[need]} <br/>{t('for ','untuk ')}<em>{name.trim()||t('a rescue','haiwan ini')}</em></h1>
   <p>{open?t('Give '+amount(offer)+' and a sponsor adds '+amount(offer)+'. Together, you cover '+amount(offer*2)+' of the cost.','Jika anda menderma '+amount(offer)+', penaja menambah '+amount(offer)+'. Jumlah bantuan ialah '+amount(offer*2)+'.'):pending?t(amount(pending)+' is reserved. Confirm the receipt to complete this gift.',amount(pending)+' telah ditempah. Sahkan resit untuk melengkapkan derma.'):valid&&raised>=goal?t('The goal is covered. Review the receipts or try another campaign.','Sasaran sudah dicapai. Semak resit atau cuba kempen lain.'):t('Matching is on hold. Check the pledge and the trial results.','Padanan dijeda. Semak ikrar dan keputusan ujian.')}</p>
   {valid&&<section className="funds">
    <strong>{amount(raised)} <small>{t('raised','terkumpul')}</small></strong>
    <small>{amount(Math.max(0,goal-raised))} {t('to go','lagi')}</small>
    <progress aria-label={t('Campaign funding','Dana kempen')} max={goal} value={raised}/>
   </section>}
   <HStack gap={3} className="actions">
    <a className="primary" href={open||pending?'#gift':'#review'}>{open?t('Try a matched gift','Cuba derma padanan'):pending?t('Review receipt','Semak resit'):t('View statement','Lihat penyata')} <Icon name="arrow"/></a>
    <a className="tour" href="#fund11">{t('Open fundraisers','Buka kempen derma')} <Icon name="diagonal" size={16}/></a>
   </HStack>
   <small className="disclosure"><Icon name="shield" size={16}/>{t('Demo only. No money moves.','Simulasi sahaja. Tiada wang dipindahkan.')}</small>
  </section>
  <section className="portrait">
   {show?<Milo ms={ms}/>:<figure><img fetchPriority="high" src={img||'./rescue.webp'} width="1254" height="1254" alt={img?name:t('Illustrative portrait of a golden puppy and a ginger kitten','Gambar ilustrasi anak anjing keemasan dan anak kucing jingga')}/></figure>}
   <svg className="sketch" aria-hidden="true" viewBox="0 0 90 80"><path d="M41 66C-19 29 16-11 40 32 68-17 110 23 41 66ZM52 71Q75 61 80 48"/></svg>
   <button className="viewPet" aria-pressed={show} onClick={()=>setShow(!show)}><Icon name={show?'image':'cube'} size={17}/>{show?t('Show photo','Lihat foto'):t('Meet Milo in 3D','Lihat Milo dalam 3D')}</button>
   {open&&<section className="seal"><strong>1:1</strong>{t('Match','Padanan')}</section>}
  </section>
 </section>
 <nav className="pathways" aria-label={t('Explore MatchPaws','Terokai MatchPaws')}>
 {['home','gift','chart'].map((icon,i)=><a href={['#fund11','#fund11','#fund11'][i]} key={icon} onClick={()=>window.dispatchEvent(new CustomEvent('fund-tab',{detail:[1,2,4][i]}))}><Icon name={icon} size={29}/><section><strong>{t(['For shelters','For sponsors','The evidence'],['Pusat perlindungan','Penaja','Hasil kajian'])[i]}</strong><small>{t(['Create a rescue appeal','Set a matching budget','Compare five budgets'],['Bina kempen bantuan','Tetapkan bajet padanan','Bandingkan lima bajet'])[i]}</small></section><Icon name="diagonal" size={18}/></a>)}
 </nav>
 </>
}

