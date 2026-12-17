const assert=require('node:assert/strict'),M=require('../engine.js'),S=require('../solo-engine.js');
const cases=[
 {kind:'notTwo',a:'suspect',b:'place',x:0,values:[0,1]},
 {kind:'notTwo',a:'weapon',b:'place',x:3,values:[0,1]},
 {kind:'separate',suspect:0,weapon:0},
 {kind:'indirect',form:'person',suspect:0,weapon:0},
 {kind:'indirect',form:'place',place:0,weapon:0},
 {kind:'xor',left:{kind:'pair',a:'suspect',b:'weapon',x:0,y:0,yes:true},right:{kind:'pair',a:'place',b:'suspect',x:0,y:0,yes:true}},
 {kind:'implies',left:{kind:'pair',a:'suspect',b:'weapon',x:0,y:0,yes:true},right:{kind:'pair',a:'place',b:'suspect',x:0,y:0,yes:true}},
 {kind:'together',suspect:0,weapon:0,place:0},
 {kind:'pair',a:'suspect',b:'weapon',x:0,y:0,yes:true},
 {kind:'pair',a:'suspect',b:'weapon',x:0,y:0,yes:false},
 {kind:'pair',a:'weapon',b:'place',x:0,y:0,yes:true},
 {kind:'pair',a:'weapon',b:'place',x:0,y:0,yes:false},
 {kind:'pair',a:'place',b:'suspect',x:0,y:0,yes:true},
 {kind:'pair',a:'place',b:'suspect',x:0,y:0,yes:false},
 {kind:'either',a:'suspect',b:'weapon',x:0,values:[0,1]},
 {kind:'either',a:'suspect',b:'place',x:0,values:[0,1]},
 {kind:'either',a:'weapon',b:'place',x:0,values:[0,1]}
];
for(const t of M.THEMES){
 for(const p of t.places)assert.ok(p.from);
 for(const c of cases){
  const before=JSON.stringify(c),forms=new Set();
  for(let seed=0;seed<100;seed++){
   const text=S.describe(c,t.id,seed);forms.add(text);
   assert.equal(text,S.describe(c,t.id,seed));assert.ok(!text.includes('undefined'));assert.ok(text.endsWith('.'));
  }
  assert.ok(forms.size>=(['xor','implies'].includes(c.kind)?1:4),`Not enough variations: ${t.id} ${JSON.stringify(c)}`);
  assert.equal(JSON.stringify(c),before,'text formatting mutated the clue');
 }
}
const axe={kind:'pair',a:'weapon',b:'place',x:2,y:0,yes:true};
const axeForms=Array.from({length:100},(_,seed)=>S.describe(axe,'sumulahti',seed));
assert.ok(axeForms.includes('Halkomakirves löytyi Kuusirannan savusaunasta.'));
assert.ok(axeForms.includes('Halkomakirves oli kätkettynä Kuusirannan savusaunassa.'));
const person={kind:'pair',a:'place',b:'suspect',x:0,y:0,yes:true};
const personForms=Array.from({length:100},(_,seed)=>S.describe(person,'sumulahti',seed));
assert.ok(personForms.includes('Kaarlo Korpela nähtiin Kuusirannan savusaunassa.'));
const scissors={kind:'pair',a:'weapon',b:'place',x:3,y:0,yes:true};
const scissorsForms=Array.from({length:100},(_,seed)=>S.describe(scissors,'kunta',seed));
assert.ok(scissorsForms.includes('Avajaisten juhlasakset löytyivät valtuustosalista.'));
assert.ok(scissorsForms.includes('Avajaisten juhlasakset olivat kätkettyinä valtuustosalissa.'));
const negatives=Array.from({length:100},(_,seed)=>S.describe({...scissors,yes:false},'kunta',seed));
assert.ok(negatives.some(s=>s.includes('eivät olleet')));assert.ok(negatives.some(s=>s.includes('etteivät avajaisten juhlasakset olleet')));
console.log('Wording: 17 clue forms × 6 themes × 100 seeds; varied, deterministic, non-mutating text; elative locations and plural scissors passed.');

// Property clues use explicit Finnish inflections, including plural weapons.
for(const t of M.THEMES)for(const yes of [true,false]){
 for(const [a,b,x,trait,traitValue] of [
  ['place','suspect',0,'hand','left'],['weapon','suspect',3,'eyes','blue'],
  ['place','suspect',0,'hair','grey'],['place','weapon',0,'weight','medium'],
  ['suspect','weapon',0,'material','metal'],['place','weapon',0,'material','mixed']]){
  const c={kind:'attribute',a,b,x,trait,traitValue,members:[0,1],yes};
  const text=S.describe(c,t.id,12);assert.ok(!text.includes('undefined'));assert.ok(text.endsWith('.'));assert.equal(text,S.describe(c,t.id,12));
 }
}
assert.equal(S.describe({kind:'attribute',a:'place',b:'weapon',x:0,trait:'weight',traitValue:'medium',members:[0,1],yes:true},'sumulahti'),'Kuusirannan savusaunasta löytyi keskipainoinen ase.');
assert.match(S.describe({kind:'attribute',a:'weapon',b:'suspect',x:3,trait:'eyes',traitValue:'blue',members:[0,1],yes:true},'kunta'),/mukana olivat avajaisten juhlasakset/);
console.log('Property wording: all themes, both polarities, inflected weights/materials and plural scissors passed.');

const knife={kind:'pair',a:'suspect',b:'weapon',x:0,y:0,yes:true};
const knifeForms=Array.from({length:300},(_,seed)=>S.describe(knife,'sumulahti',seed));
for(const fragment of ['taskustaan','rep','veisteli kaarnavenettä','kantamassa','Kaarlolla oli'])assert.ok(knifeForms.some(text=>text.includes(fragment)),fragment);
const rifle={...knife,y:3};assert.ok(Array.from({length:100},(_,seed)=>S.describe(rifle,'sumulahti',seed)).every(text=>!text.includes('taskustaan')));
for(const t of M.THEMES)for(let place=0;place<4;place++)for(const a of ['suspect','weapon'])for(const yes of [true,false]){
 const clue={kind:'scene',a,b:'place',x:0,place,yes};assert.ok(S.describe(clue,t.id).includes(t.places[place].sceneAt));
}
console.log('Narrative wording: pocket, backpack, actions, named possession, size-sensitive weapons and all 24 place descriptions passed.');

assert.equal(S.statementText({speaker:0,claim:{kind:'pair',a:'suspect',b:'weapon',x:0,y:0,yes:true}},'sumulahti'),'Toin mukanani perintöpuukon.');
assert.equal(S.statementText({speaker:0,claim:{kind:'pair',a:'place',b:'suspect',x:0,y:0,yes:false}},'sumulahti'),'En ollut Kuusirannan savusaunassa.');
