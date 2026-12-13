// A case consists of two key columns, a join type and a projection.
const rules=['SQL semantics','Only one match per left row','Drop unmatched left rows','Match NULL to NULL','Count padded rows in COUNT(b.id)','Keep unmatched rows in INNER']
const prior=()=>rules.map(()=>1/rules.length)
function trace({a,b,left,count},rule=0){
  return a.flatMap((key,i)=>{
    let matches=b.flatMap((k,j)=>k===key&&(key!==null||rule===3)?[j]:[])
    if(rule===1) matches=matches.slice(0,1)
    if(!matches.length && (left?rule!==2:rule===5)) matches=[null]
    return matches.map(j=>({i,j,used:!count||j!==null||rule===4}))
  })
}
function predict(q,r=0){return trace(q,r).filter(x=>x.used).length}
function update(p,q,y){
  const v=p.map((x,r)=>x*(predict(q,r)===y?.92:.08/9))
  const sum=v.reduce((a,b)=>a+b,0)
  // Allow for learning between questions.
  return v.map(x=>.96*x/sum+.04/v.length)
}
function gain(p,q){
  const mass=Array(10).fill(0)
  p.forEach((x,r)=>mass[predict(q,r)]+=x)
  const h=x=>-x*Math.log2(x)
  return mass.reduce((s,x)=>s+h(.92*x+(1-x)*.08/9),0)-h(.92)-9*h(.08/9)
}
const bank=[]
for(const a of [[1],[2],[null],[1,2],[1,null],[2,null],[1,1,2],[1,2,null],[1,1,null]])
for(const b of [[1],[2],[null],[1,1],[2,2],[1,null],[2,null],[1,2],[1,1,null],[2,2,null],[1,1,2]])
for(const left of [true,false])for(const count of [false,true])bank.push({a,b,left,count})
function choose(p,seen){
  let best,score=-Infinity
  for(const q of bank){
    if(seen.includes(q))continue
    const s=gain(p,q)-.003*(q.a.length+q.b.length)
    if(s>score){score=s;best=q}
  }
  return best
}
function witness(q,r){
  // Enumerate every non-empty pair of row subsets in this case.
  const subsets=a=>Array.from({length:2**a.length-1},(_,i)=>a.filter((_,j)=>(i+1)&(1<<j)))
  let best,size=Infinity
  for(const a of subsets(q.a))for(const b of subsets(q.b)){
    const sub={...q,a,b}
    if(a.length+b.length<size && predict(sub)!==predict(sub,r)){
      size=a.length+b.length;best=sub
    }
  }
  return best
}
if(typeof module!=='undefined')module.exports={rules,prior,trace,predict,update,gain,bank,choose,witness}
