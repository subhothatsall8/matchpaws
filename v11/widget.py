from pathlib import Path
js=Path('v10/risk.mjs').read_text(encoding='utf-8-sig').replace('export ','')+'\nfunction estimate'+Path('v9rules.mjs').read_text().split('export function estimate')[1].split('export function parseEvidence')[0]
pet=Path('pet.json').read_text()
import json
pet=json.dumps({k:json.loads(pet)[k] for k in ['age_max','table']})
Path('Widget.html').write_text("""<!doctype html><html lang=en><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>MatchPaws V11</title>
<style>body{font:17px/1.55 system-ui;color:#123f34;background:#faf7ee;max-width:35rem;margin:auto;padding:5%}label{display:block;margin:8px 0}input,select{font:inherit;max-width:100%;box-sizing:border-box;padding:9px;border-radius:10px;border:1px solid #587467;width:100%}output{display:block;padding:1rem;background:#174735;color:white;border-radius:18px}h1{font:36px Georgia}</style>
<h1>MatchPaws · V11</h1><select id=l aria-label="Language"><option value=en>English</option><option value=ms>Bahasa Melayu</option></select>
<p></p><label><span></span><input maxlength=40 value="Luna"></label>
<label><span></span><select id=s><option value=dog>Dog</option><option value=cat>Cat</option></select></label>
<div></div><output aria-live=polite></output><script>"""+js+'\nconst pet='+pet+"""
const el=x=>document.querySelector(x),lang=el('#l'),species=el('#s')
el('div').innerHTML=[48,60,1,14].map(x=>'<label><span></span><input type=number min=0 required value='+x+'></label>').join('')
lang.value='en'
function render(){
 const ms=lang.value==='ms',t=(x,y)=>ms?y:x
 document.documentElement.lang=lang.value;lang.setAttribute('aria-label',t('Language','Bahasa'))
 species.options[0].text=t('Dog','Anjing');species.options[1].text=t('Cat','Kucing')
 document.querySelectorAll('span').forEach((e,i)=>e.textContent=t(['Rescue name','Species','Age in months','Visitors per group','Gifts without matching','Gifts with matching'],['Nama haiwan','Spesies','Umur dalam bulan','Pelawat setiap kumpulan','Derma tanpa padanan','Derma dengan padanan'])[i])
 el('p').textContent=t('Fictional listing · trial check only. No payment.','Profil rekaan · semakan ujian sahaja. Tiada bayaran.')
 const [name,...v]=Array.from(document.querySelectorAll('input'),e=>e.value)
 const score=estimate([species.value,...v],pet)
 el('output').textContent=!score||!name.trim()?t('Check the inputs.','Semak input.') : name+' · '+(score.priority?t('Trial qualifies. Check sponsor funds.','Ujian layak. Semak baki penaja.'):t('Pause matching','Tangguhkan padanan'))+' · p = '+score.pValue.toPrecision(3)
}
document.addEventListener('input',render);document.addEventListener('change',render);render()
</script></html>""",encoding='utf8')
