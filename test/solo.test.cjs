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
let eitherCases=0;const observed=new Set();
for(const level of ['easy','normal','hard'])for(let seed=0;seed<200;seed++){
 const s=S.create({level,seed});
 const valid=candidates.filter(m=>s.clues.every(c=>independentMatch(m,c)));
 assert.equal(valid.length,1,`Ambiguous case ${seed} ${level}`);
 assert.deepEqual(valid[0].weapon,s.solution.weapon);assert.deepEqual(valid[0].place,s.solution.place);
 assert.ok(s.clues.length>=3&&s.clues.length<=20);
 s.clues.forEach(c=>{observed.add(c.kind);assert.equal(typeof S.describe(c),'string');assert.ok(S.describe(c).length>20)});
 for(let i=0;i<s.clues.length;i++)assert.ok(candidates.filter(m=>s.clues.every((c,j)=>j===i||independentMatch(m,c))).length>1,'redundant clue');
 const counts={positive:0,negative:0,either:0,together:0,notTwo:0,separate:0,indirect:0,xor:0,implies:0,personTrait:0,weaponTrait:0};s.clues.forEach(c=>counts[c.kind==='pair'?(c.yes?'positive':'negative'):c.kind==='attribute'?(c.b==='suspect'?'personTrait':'weaponTrait'):c.kind]++);
 assert.ok(counts.positive>=1&&counts.negative>=1);assert.ok(Math.abs(counts.positive-counts.negative)<=1);assert.ok(counts.either<=1);assert.ok(counts.together<=1);if(level==='normal')assert.equal(counts.together,1);if(level==='hard'){assert.equal(counts.xor,0);assert.equal(counts.implies,0);assert.equal(counts.personTrait,1);assert.equal(counts.weaponTrait,1);}
 assert.ok(s.clues.every(c=>c.kind!=='xor'&&c.kind!=='implies'),'Removed clue type in new case');
 for(const c of s.clues.filter(c=>c.kind==='implies'))for(const atom of [c.left,c.right]){
  // Check semantics independently: no single clue, including the condition
  // itself, may establish or rule out either embedded statement by itself.
  for(const other of s.clues){
   const possible=candidates.filter(m=>independentMatch(m,other));
   assert.equal(new Set(possible.map(m=>independentMatch(m,atom))).size,2,'Condition bypassed by a single clue');
  }
 }
 const answer=S.answer(s);
 assert.equal(valid[0][s.crime.type][answer.suspect],s.crime.value);
 assert.equal(S.solutions(s.clues).length,1);
 if(level==='easy')assert.ok(s.clues.every(c=>c.kind==='pair'));
 else if(level==='normal'&&s.clues.some(c=>c.kind==='either'))eitherCases++;
 const hint=S.hint(s);assert.ok(hint);assert.equal(s.notes[hint.g][hint.i],hint.value);assert.equal(s.hints.length,1);
 const truth=S.matrix(s);s.notes[0][0]=!truth[0][0];const correction=S.hint(s);assert.equal(correction.g,0);assert.equal(correction.i,0);assert.equal(s.notes[0][0],truth[0][0]);
 assert.throws(()=>S.accuse(s,{suspect:null,weapon:0,place:0}));assert.equal(s.attempts,0);
 assert.equal(S.accuse(s,{...answer,suspect:(answer.suspect+1)%4}),false);assert.equal(s.phase,'playing');
 assert.equal(S.accuse(s,answer),true);assert.equal(s.phase,'solved');assert.equal(s.attempts,2);
 assert.throws(()=>S.hint(s));
}
assert.ok(eitherCases>20&&eitherCases<150,'Either/or clues should be occasional');
for(const kind of ['pair','either','together','notTwo','separate','indirect','attribute'])assert.ok(observed.has(kind),kind);
const a=S.create({seed:321,level:'normal'}),b=S.create({seed:321,level:'normal'});
assert.deepEqual(a.clues,b.clues);assert.deepEqual(a.solution,b.solution);assert.deepEqual(a.crime,b.crime);
const all=S.create({seed:3});all.notes=S.matrix(all);assert.equal(S.hint(all),null);
assert.deepEqual(M.PAIRS[2],['place','suspect']);
console.log(`Solo engine: 600 cases independently checked for unique complete solutions and nonredundant clues; ${eitherCases}/200 normal cases contain either/or clues. Hints, retries and deterministic seeds passed.`);
