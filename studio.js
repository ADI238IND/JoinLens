const root=document.getElementById('app')
const tips=[
'Trace each left row. Count its matching pairs, then apply the aggregate.',
'One left row can pair with several right rows. List every pair before counting.',
'A LEFT JOIN keeps a left row even when it has no partner. Its right columns become NULL.',
'NULL = NULL evaluates to unknown. Only a true comparison creates a match.',
'COUNT(b.id) skips rows with a NULL right ID. COUNT(*) counts every output row.',
'An INNER JOIN drops a left row when it has no matching right row.'
]
let p,q,historyRows,answer,lab
function reset(){
  p=prior(); historyRows=[]; next()
}
function next(){
  answer=undefined
  if(historyRows.length===6)return report()
  q=choose(p,historyRows.map(h=>h.q))
  render()
}
function submit(y){
  if(answer!==undefined)return
  answer=y
  p=update(p,q,y)
  historyRows.push({q,y})
  lab=structuredClone(q)
  render()
}
const key=k=>k===null?'<span class="muted">NULL</span>':k
function table(t,rows,editable=false){
  return '<strong>'+t+' · '+(t==='a'?'Tickets':'Scans')+'</strong><table><tr><th>id</th><th>k</th></tr>'+
    rows.map((k,i)=>'<tr><td>'+ (i+1)+'</td><td>'+(editable?
    `<select aria-label="Table ${t} row ${i+1}" onchange="edit('${t}',${i},this.value)">`+
    [1,2,null].map(n=>`<option ${k===n?'selected':''}>${n??'NULL'}</option>`).join('')+'</select>':key(k))+'</td></tr>').join('')+'</table>'
}
const tables=(s,e=false)=>'<div class="pair">'+table('a',s.a,e)+table('b',s.b,e)+'</div>'
function sql(s){
  return `<pre><b>SELECT</b> <em>COUNT(${s.count?'b.id':'*'})</em>
<b>FROM</b> tickets a
<b>${s.left?'LEFT':'INNER'} JOIN</b> scans b <b>ON</b> a.k = b.k</pre>`
}
function traceView(s){
  const rows=trace(s)
  return '<h3>'+rows.length+' joined rows → count '+predict(s)+'</h3><table><tr><th>a.id</th><th>b.id</th><th>Counted?</th></tr>'+
  rows.map(x=>`<tr><td>${x.i+1}</td><td>${key(x.j===null?null:x.j+1)}</td><td>${x.used?'Yes':'No'}</td></tr>`).join('')+'</table>'+
  s.a.map((_,i)=>rows.some(x=>x.i===i)?'':`<small>Ticket ${i+1} has no match and drops out. </small>`).join('')
}
function edit(t,i,v){
  lab[t][i]=v==='NULL'?null:Number(v)
  document.getElementById('live').innerHTML=traceView(lab)
}
function model(){
  return '<div class="tag">Rule probabilities</div>'+rules.map((r,i)=>
    `<div class="row"><small>${r}</small><strong>${Math.round(p[i]*100)}%</strong></div><div class="bar"><div style="width:${p[i]*100}%"></div></div>`).join('')+
   '<small>These estimates compare six possible rules. A single guess can move them sharply. They are not grades.</small>'
}
function coach(){
  if(answer===undefined)return `<div class="tag">Adaptive practice</div><h2>Why this case?</h2><p>These tables help separate competing ways of reading the query.</p><strong>${gain(p,q).toFixed(2)} bits</strong> of expected information<hr>${model()}`
  const correct=predict(q)===answer
  const candidates=rules.map((_,i)=>i).filter(i=>predict(q,i)===answer).sort((a,b)=>p[b]-p[a])
  const r=candidates[0],s=!correct&&r?witness(q,r):null
  return `<div class="tag">Your answer · ${answer}</div><h2>${correct?'Correct':'SQL returns '+predict(q)}</h2>`+
   (s?`<p>One possible explanation</p><h3>${rules[r]}</h3><p>${tips[r]}</p><div class="note"><div class="tag">Smallest contrast</div><p>Same query, fewer or equal rows</p>${tables(s)}<b>That rule → ${predict(s,r)} &nbsp; / &nbsp; SQL → ${predict(s)}</b></div>`:
   '<p>'+(correct?'Your answer matches SQL. Check the row trace to verify your reasoning.':'None of the six rules predicts this value. Review each output row before trying again.')+'</p>')+
   `<button class="primary" onclick="next()">${historyRows.length===6?'See learning plan':'Next case'} →</button><details><summary>Inspect estimates</summary>${model()}</details>`
}
function render(){
 const open=answer===undefined
 root.innerHTML=`<div class="tag">SQL joins &nbsp; / &nbsp; Case 0${historyRows.length+Number(open)} of 06</div><h1>${open?'What does this query return?':'Follow the rows.'}</h1>
 <p>${open?'Each ticket can have several scans. Predict the single number returned by COUNT.':'Compare the joined rows with the ones that contribute to the count.'}</p>
 <section class="grid"><article>${sql(q)}${tables(q)}
 ${open?'<h3>Choose the count</h3><div class="numbers">'+Array.from({length:10},(_,i)=>`<button onclick="submit(${i})">${i}</button>`).join('')+'</div>':traceView(q)+
 '<details><summary>Experiment · change a key</summary><p>Try a different key. The experiment does not affect your score.</p>'+tables(lab,true)+'<div id="live">'+traceView(lab)+'</div></details>'}
 </article><aside>${coach()}</aside></section>`
 window.scrollTo(0,0)
}
function report(){
 const errors=historyRows.filter(h=>predict(h.q)!==h.y)
 const hits=rules.map((_,i)=>errors.filter(h=>predict(h.q,i)===h.y).length)
 const focus=hits.indexOf(Math.max(...hits))
 root.innerHTML=`<div class="tag">Session review</div><h1>${6-errors.length} of 6 correct</h1><section class="grid"><article><h2>${focus?'Practise next':'Next exercise'}</h2><div class="note">${focus?rules[focus]+' · consistent with '+hits[focus]+' missed case(s)':errors.length?'Rebuild the row trace':'Try a transfer challenge'}<p>${focus||errors.length?tips[focus]:'Explain to a teammate when COUNT(*) differs from COUNT(b.id). Construct a two-row example.'}</p></div><h3>Replay each query</h3>`+
 historyRows.map(({q:s,y},i)=>`<details><summary>0${i+1} &nbsp; You chose ${y} · SQL returned ${predict(s)}</summary>${sql(s)}${tables(s)}${traceView(s)}</details>`).join('')+
 '<button class="primary" onclick="window.print()">Print or save review</button></article><aside>'+model()+'</aside></section>'
 window.scrollTo(0,0)
}
reset()
