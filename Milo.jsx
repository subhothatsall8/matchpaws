import React,{useEffect,useRef,useState} from 'react'
import * as T from 'three'

function build(canvas){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
 renderer.setPixelRatio(Math.min(devicePixelRatio,2))
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-3,3,3,-3,.1,30)
 camera.position.set(0,2,10);camera.lookAt(0,0,0)
 const add=(p,obj,x=0,y=0,z=0)=>{p.add(obj);obj.position.set(x,y,z);return obj}
 const clay=(color,roughness=.65,metalness=.03)=>new T.MeshStandardMaterial({color,roughness,metalness})
 const fur=clay(0xee823e),cream=clay(0xffefd0),pink=clay(0xf58282),ink=clay(0x231423,.23),stripe=clay(0xa74424),gold=clay(0xffbe53,.24,.4),jade=clay(0x007c76),base=clay(0x433a35)
 const sphere=new T.SphereGeometry(1,48,32)
 function ball(p,m,x,y,z,w,h=w,d=w){let b=add(p,new T.Mesh(sphere,m),x,y,z);b.scale.set(w,h,d);return b}
 function line(p,m,points,r){
 const path=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)))
 return add(p,new T.Mesh(new T.TubeGeometry(path,32,r,10,false),m))}
 const cat=add(scene,new T.Group())
 const head=add(cat,new T.Group(),0,.55,0)
 ball(head,fur,0,0,0,1.52,1.23,1.18)
 const eyes=[]
 for(let s of [-1,1]){
  const ear=add(head,new T.Group(),s*.96,.91,0)
  ear.rotation.z=-s*.4
  const triangle=new T.Shape()
  triangle.moveTo(-.52,0);triangle.lineTo(.52,0);triangle.lineTo(.10,.92);triangle.quadraticCurveTo(0,1.08,-.1,.92);triangle.closePath()
  const geo=new T.ExtrudeGeometry(triangle,{depth:.2,bevelSegments:8,bevelSize:.12,bevelThickness:.18})
  add(ear,new T.Mesh(geo,fur),0,-.15,-.12)
  add(ear,new T.Mesh(geo,pink),0,.06,.12).scale.set(.62,.61,.7)
  ball(head,cream,s*.29,-.32,1.015,.485,.385,.22)
  const eye=add(head,new T.Group(),s*.624,.10,1.065)
  eyes.push(eye)
  ball(eye,ink,0,0,0,.198,.244,.132)
  ball(eye,cream,-.056,.074,.113,.051)
  ball(eye,cream,.055,-.074,.116,.022)
  ball(head,pink,s*.976,-.146,.89,.195,.1,.048).rotation.y=s*.72
  line(head,ink,[[0,-.22,1.26],[s*.14,-.35,1.25],[s*.27,-.29,1.24]],.019)
  for(let i=0;i<2;i++){
    line(head,cream,[[s*1.12,-.32-i*.08,.77],[s*1.49,-.28-i*.15,.69],[s*1.85,-.22-i*.26,.61]],.016)
  }
  ball(cat,fur,s*.76,-1.53,.05,.52,.53,.66)
  ball(cat,cream,s*.57,-1.81,.79,.46,.27,.52)
  ball(cat,fur,s*.56,-1.18,.67,.31,.57,.30).rotation.z=s*.4
  ball(cat,cream,s*.405,-1.34,1,.258,.261,.227)
 }
 for(let s of [-1,0,1]) ball(head,stripe,s*.32,.977,.665,.108,.30,.085).rotation.x=-.85
 ball(head,stripe,0,-.13,1.267,.139,.09,.092)
 ball(cat,fur,0,-1.08,0,1.01,1.04,.84)
 ball(cat,cream,0,-1.32,.48,.65,.68,.54)
 ball(cat,jade,0,-.57,0,.925,.24,.83)
 const tip=[1.81,-.93,-.5]
 line(cat,fur,[[.52,-1.65,-.6],[1.51,-1.65,-.53],[1.94,-1.34,-.5],tip],.209)
 ball(cat,cream,...tip,.22)
 const token=add(cat,new T.Group(),0,-1.25,1.06)
 const disc=(p,m,r,h,y)=>add(p,new T.Mesh(new T.CylinderGeometry(r,r,h,80),m),0,y,0)
 disc(token,gold,.50,.14,0).rotation.x=1.57
 add(token,new T.Mesh(new T.TorusGeometry(.435,.022,10,64),cream),0,0,.076)
 ball(token,stripe,0,-.09,.074,.176,.127,.046)
 for(let a of [-1.13,-.38,.38,1.13])ball(token,stripe,.22*Math.sin(a),.24*Math.cos(a)-.012,.076,.058,.074,.031)
 disc(scene,base,2.22,.23,-2.18);disc(scene,gold,2.20,.04,-2.31)
 ball(scene,ink,0,-2.064,0,1.55,.015,1.35)
 add(scene,new T.HemisphereLight(0xfff4ed,0xebb2be,1.4))
 add(scene,new T.DirectionalLight(0xffe7c2,2.35),4,7,5)
 add(scene,new T.DirectionalLight(0xffaac1,3.1),-5,4,-3)
 add(scene,new T.DirectionalLight(0xbaceff,1.1),-5,1,3)
 const media=matchMedia('(prefers-reduced-motion: reduce)')
 let dx=0,dy=0,frame,visible=true,blink=-Infinity
 cat.rotation.y=-.18
 head.rotation.x=-.08
 head.rotation.z=-.045
 function render(t){
  if(!visible)return
  const ease=media.matches?1:.19
  const yaw=dx*.48,pitch=dy*.22-.08
  head.rotation.y+=(yaw-head.rotation.y)*ease
  head.rotation.x+=(pitch-head.rotation.x)*ease
  const elapsed=t-blink
  const blinking=!media.matches && elapsed>=0 && elapsed<180
  eyes.forEach(o=>o.scale.y=blinking?1-.94*Math.sin(Math.PI*elapsed/180):1)
  renderer.render(scene,camera)
  if(blinking||Math.abs(yaw-head.rotation.y)+Math.abs(pitch-head.rotation.x)>.001)frame=requestAnimationFrame(render)
 }
 const draw=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(render)}
 const greet=()=>{blink=performance.now();draw()}
 canvas.addEventListener('pointerenter',greet)
 const resize=new ResizeObserver(()=>{if(canvas.clientWidth){renderer.setSize(canvas.clientWidth,canvas.clientWidth,false);draw()}})
 resize.observe(canvas)
 const observe=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;draw()})
 observe.observe(canvas)
 const move=e=>{const rect=canvas.getBoundingClientRect();dx=2*(e.clientX-rect.left)/rect.width-1;dy=2*(e.clientY-rect.top)/rect.height-1;draw()}
 const reset=()=>{dx=dy=0;draw()}
 canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerleave',reset);media.addEventListener('change',draw)
 return ()=>{canvas.removeEventListener('pointerenter',greet);resize.disconnect();observe.disconnect();cancelAnimationFrame(frame);media.removeEventListener('change',draw);canvas.removeEventListener('pointermove',move);canvas.removeEventListener('pointerleave',reset);scene.traverse(m=>{m.geometry?.dispose();m.material?.dispose()});renderer.dispose()}
}
export default function Milo({ms}){
 const ref=useRef(),[failed,fallback]=useState(false)
 useEffect(()=>{try{return build(ref.current)}catch{fallback(true)}},[])
 return <figure className="mascot">{failed?<img src="./milo.png" alt={ms?'Kucing jingga dengan token tapak kaki emas':'Orange cat with a gold paw token'}/>:<canvas onWebGLContextLost={()=>fallback(true)} ref={ref} aria-label={ms?'Kucing memegang token penaja. Gerakkan penuding untuk memusingkan kepalanya.':'A cat holding a sponsor token. Move your pointer to turn its head.'}/>}</figure>
}
