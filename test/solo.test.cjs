const assert=require('node:assert/strict'),S=require('../solo-engine.js'),M=require('../engine.js');
const perms=a=>a.length?a.flatMap((v,i)=>perms(a.filter((_,j)=>i!==j)).map(p=>[v,...p])):[[]];
const p=perms([0,1,2,3]);
const candidates=p.flatMap(weapon=>p.map(place=>({weapon,place})));
function independentMatch(model,c){
 if(c.kind==='xor')return independentMatch(model,c.left)!==independentMatch(model,c.right);
 if(c.kind==='implies')return !independentMatch(model,c.left)||independentMatch(model,c.right);
 if(c.kind==='separate')return model.weapon[c.suspect]!==c.weapon;
 if(c.kind==='indirect')return c.form==='person'?model.weapon[c.suspect]===c.weapon:model.place[model.weapon.indexOf(c.weapon)]===c.place;
 if(c.kind==='together')return model.place[c.suspect]===c.place&&model.place[model.weapon.indexOf(c.weapon)]===c.place;
 const assignments=[0,1,2,3].map(s=>({suspect:s,weapon:model.weapon[s],place:model.place[s]}));
 const row=assignments.find(row=>row[c.a]===c.x);
 if(c.kind==='scene')return (row[c.b]===c.place)===c.yes;
 if(c.kind==='attribute')return c.members.includes(row[c.b])===c.yes;
 if(c.kind==='notTwo')return !c.values.includes(row[c.b]);
 return c.kind==='either'?c.values.some(v=>v===row[c.b]):(row[c.b]===c.y)===c.yes;
}
// Independent truth-table checks also cover vacuously true implications.
const left={kind:'pair',a:'suspect',b:'weapon',x:0,y:0,yes:true};
const right={kind:'pair',a:'place',b:'suspect',x:0,y:1,yes:true};
const forms=[{kind:'xor',left,right},{kind:'implies',left,right},
 {kind:'notTwo',a:'suspect',b:'place',x:0,values:[0,1]},
 {kind:'separate',suspect:0,weapon:0},
 {kind:'indirect',form:'person',suspect:0,weapon:0},
 {kind:'indirect',form:'place',place:0,weapon:0}];
const truthTable=new Set();
for(const model of candidates){
 truthTable.add(`${independentMatch(model,left)}:${independentMatch(model,right)}`);
 for(const c of forms)assert.equal(S.holds(model,c),independentMatch(model,c),JSON.stringify(c));
}
assert.equal(truthTable.size,4);
const observed=new Set();
function independentSolutions(s){return candidates.filter(m=>s.clues.every(c=>independentMatch(m,c))).flatMap(m=>{
 if(!s.statements?.length)return [{...m,culprit:m[s.crime.type].indexOf(s.crime.value)}];
 return [0,1,2,3].filter(culprit=>s.statements.every(st=>independentMatch(m,st.claim)===(st.speaker!==culprit))).map(culprit=>({...m,culprit}));
});}
for(const level of ['easy','normal','hard'])for(let seed=0;seed<200;seed++){
 const s=S.create({level,seed}),valid=independentSolutions(s);
 assert.equal(valid.length,1,`Ambiguous case ${seed} ${level}`);
 assert.deepEqual(valid[0].weapon,s.solution.weapon);assert.deepEqual(valid[0].place,s.solution.place);assert.equal(valid[0].culprit,s.solution.culprit);
 assert.ok(s.clues.length>=2&&s.clues.length<=20);
 s.clues.forEach(c=>{observed.add(c.kind);assert.equal(typeof S.describe(c),'string');assert.ok(S.describe(c).length>20)});
 for(let i=0;i<s.clues.length;i++)assert.ok(independentSolutions({...s,clues:s.clues.filter((_,j)=>j!==i)}).length>1,'redundant evidence');
 assert.ok(s.clues.every(c=>c.kind!=='xor'&&c.kind!=='implies'));
 assert.equal(S.caseSolutions(s).length,1);
 if(level==='hard'){
  assert.equal(s.statements.length,4);assert.deepEqual(s.statements.map(st=>st.speaker),[0,1,2,3]);
  const truth=s.statements.map(st=>independentMatch(s.solution,st.claim));assert.equal(truth.filter(v=>!v).length,1);assert.equal(truth[s.solution.culprit],false);
  const evidenceModels=candidates.filter(m=>s.clues.every(c=>independentMatch(m,c)));assert.ok(evidenceModels.length>1,'Statements must help solve the grid');
  for(const st of s.statements)assert.ok(evidenceModels.some(m=>independentMatch(m,st.claim)),'Evidence alone must not expose a liar');
  assert.ok(s.clues.some(c=>c.kind==='attribute'));assert.equal(s.crime.type,'testimony');
 }else{
  const report=S.deductionReport(s.clues);assert.ok(report.solved,'Must solve by forward deduction without guessing');
  if(level==='easy'){assert.ok(report.rounds<=2);assert.ok(s.clues.every(c=>c.kind==='pair'));}
  else assert.ok(s.clues.filter(c=>['scene','attribute'].includes(c.kind)).length>=2);
  const counts=s.clues.filter(c=>c.kind==='pair');assert.ok(counts.some(c=>c.yes)&&counts.some(c=>!c.yes));assert.ok(Math.abs(counts.filter(c=>c.yes).length-counts.filter(c=>!c.yes).length)<=1);
 }
 const answer=S.answer(s);
 const hint=S.hint(s);assert.ok(hint);assert.equal(s.notes[hint.g][hint.i],hint.value);assert.equal(s.hints.length,1);
 const truth=S.matrix(s);s.notes[0][0]=!truth[0][0];const correction=S.hint(s);assert.equal(correction.g,0);assert.equal(correction.i,0);assert.equal(s.notes[0][0],truth[0][0]);
 assert.throws(()=>S.accuse(s,{suspect:null,weapon:0,place:0}));assert.equal(s.attempts,0);
 assert.equal(S.accuse(s,{...answer,suspect:(answer.suspect+1)%4}),false);assert.equal(s.phase,'playing');
 assert.equal(S.accuse(s,answer),true);assert.equal(s.phase,'solved');assert.equal(s.attempts,2);assert.throws(()=>S.hint(s));
}
for(const kind of ['pair','separate','indirect','attribute','scene'])assert.ok(observed.has(kind),kind);
// Legacy saves still interpret old XOR and condition clues without migration.
const a=S.create({seed:321,level:'normal'}),b=S.create({seed:321,level:'normal'});
assert.deepEqual(a.clues,b.clues);assert.deepEqual(a.solution,b.solution);assert.deepEqual(a.crime,b.crime);
const all=S.create({seed:3});all.notes=S.matrix(all);assert.equal(S.hint(all),null);
assert.deepEqual(M.PAIRS[2],['place','suspect']);
console.log(`Solo engine: 600 cases independently checked for unique complete solutions and nonredundant clues; Hard witnesses, sole liar, essential evidence, forward-deduction levels and place clues passed. Hints, retries and deterministic seeds passed.`);
