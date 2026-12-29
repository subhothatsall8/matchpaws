export function proportionInterval(k,n){
  const z=1.96,p=k/n,q=z*z/n
  const half=z*Math.sqrt((p*(1-p)+q/4)/n)
  return [-1,1].map(sign=>(Math.max(0,Math.min(1,(p+q/2+sign*half)/(1+q)))*100).toFixed(1)+'%').join(' – ')
}
export function pilotSize(base,target){
  const a=base/100,b=target/100,m=(a+b)/2
  if(!(a>=0.01&&b<=0.99&&b-a>=0.00099999999))return null
  const size=Math.ceil(((1.96*Math.sqrt(2*m*(1-m))+0.841621*Math.sqrt(a*(1-a)+b*(1-b)))/(b-a))**2)
  return {size,total:size*2,maximum:size*10}
}
