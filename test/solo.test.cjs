const assert=require('node:assert/strict'),S=require('../solo-engine.js'),M=require('../engine.js');
const perms=a=>a.length?a.flatMap((v,i)=>perms(a.filter((_,j)=>i!==j)).map(p=>[v,...p])):[[]];
const p=perms([0,1,2,3]);
const candidates=p.flatMap(weapon=>p.map(place=>({weapon,place})));
function independentMatch(model,c){
 const assignments=[0,1,2,3].map(s=>({suspect:s,weapon:model.weapon[s],place:model.place[s]}));
 const row=assignments.find(row=>row[c.a]===c.x);
 return c.kind==='either'?c.values.some(v=>v===row[c.b]):(row[c.b]===c.y)===c.yes;
}
let eitherCases=0;
for(const level of ['easy','normal'])for(let seed=0;seed<200;seed++){
 const s=S.create({level,seed});
 const valid=candidates.filter(m=>s.clues.every(c=>independentMatch(m,c)));
 assert.equal(valid.length,1,`Ambiguous case ${seed} ${level}`);
 assert.deepEqual(valid[0].weapon,s.solution.weapon);assert.deepEqual(valid[0].place,s.solution.place);
 assert.ok(s.clues.length>=3&&s.clues.length<=20);
 s.clues.forEach(c=>{assert.equal(typeof S.describe(c),'string');assert.ok(S.describe(c).length>20)});
 for(let i=0;i<s.clues.length;i++)assert.ok(candidates.filter(m=>s.clues.every((c,j)=>j===i||independentMatch(m,c))).length>1,'redundant clue');
 const answer=S.answer(s);
 assert.equal(valid[0][s.crime.type][answer.suspect],s.crime.value);
 assert.equal(S.solutions(s.clues).length,1);
 if(level==='easy')assert.ok(s.clues.every(c=>c.kind==='pair'));
 else if(s.clues.some(c=>c.kind==='either'))eitherCases++;
 const hint=S.hint(s);assert.ok(hint);assert.equal(s.notes[hint.g][hint.i],hint.value);assert.equal(s.hints.length,1);
 const truth=S.matrix(s);s.notes[0][0]=!truth[0][0];const correction=S.hint(s);assert.equal(correction.g,0);assert.equal(correction.i,0);assert.equal(s.notes[0][0],truth[0][0]);
 assert.throws(()=>S.accuse(s,{suspect:null,weapon:0,place:0}));assert.equal(s.attempts,0);
 assert.equal(S.accuse(s,{...answer,suspect:(answer.suspect+1)%4}),false);assert.equal(s.phase,'playing');
 assert.equal(S.accuse(s,answer),true);assert.equal(s.phase,'solved');assert.equal(s.attempts,2);
 assert.throws(()=>S.hint(s));
}
assert.ok(eitherCases>80,'Normal mode should regularly contain either/or reasoning');
const a=S.create({seed:321,level:'normal'}),b=S.create({seed:321,level:'normal'});
assert.deepEqual(a.clues,b.clues);assert.deepEqual(a.solution,b.solution);assert.deepEqual(a.crime,b.crime);
const all=S.create({seed:3});all.notes=S.matrix(all);assert.equal(S.hint(all),null);
assert.deepEqual(M.PAIRS[2],['place','suspect']);
console.log(`Solo engine: 400 cases independently checked for unique complete solutions and nonredundant clues; ${eitherCases}/200 normal cases contain either/or clues. Hints, retries and deterministic seeds passed.`);
