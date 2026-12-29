// Conditional on total gifts under the null, the matched count is hypergeometric.
export function tail(n,a,b){
 if(!n||b<=Math.max(0,a+b-n))return 1
 const s=a+b,center=Math.floor(s/2)
 let mass=1,upper=center>=b?1:0,w=1
 for(let k=center;k<Math.min(s,n);k++){
  w*=(n-k)*(s-k)/((k+1)*(n-s+k+1))
  mass+=w
  if(k+1>=b)upper+=w
  if(w===0)break
 }
 w=1
 for(let k=center;k>Math.max(0,s-n);k--){
  w*=k*(n-s+k)/((n-k+1)*(s-k+1))
  mass+=w
  if(k-1>=b)upper+=w
  if(w===0)break
 }
 return Math.min(1,upper/mass)
}
