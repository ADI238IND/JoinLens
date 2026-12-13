const {DatabaseSync}=require('node:sqlite')
const assert=require('node:assert/strict')
const {bank,prior,rules,choose,predict,update,witness}=require('./engine')
const db=new DatabaseSync(':memory:')
db.exec('create table a(id integer primary key,k int); create table b(id integer primary key,k int)')
let checks=0
for(const q of bank){
  for(const t of ['a','b']){
    db.exec('delete from '+t)
    for(const k of q[t])db.prepare('insert into '+t+'(k) values (?)').run(k)
  }
  const sql='select count('+(q.count?'b.id':'*')+') as n from a '+(q.left?'left':'inner')+' join b on a.k=b.k'
  assert.equal(predict(q),db.prepare(sql).get().n)
  for(let r=1;r<rules.length;r++){
    if(predict(q)===predict(q,r))continue
    const s=witness(q,r)
    assert.notEqual(predict(s),predict(s,r))
    checks++
  }
}
console.log(bank.length,'SQLite matches,',checks,'contrasts verified')
for(let r=0;r<rules.length;r++){
  let p=prior(),seen=[]
  for(let i=0;i<6;i++){
    const q=choose(p,seen)
    seen.push(q)
    p=update(p,q,predict(q,r))
    assert.ok(Math.abs(p.reduce((s,x)=>s+x)-1)<1e-8)
  }
  assert.equal(p.indexOf(Math.max(...p)),r)
}
console.log('All six simulated rules recovered')
