(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./engine.js'):root.Murha);if(typeof module==='object'&&module.exports)module.exports=api;else root.MurhaSolo=api;})(typeof globalThis!=='undefined'?globalThis:this,function(M){
 'use strict';
 const permutations=a=>a.length?a.flatMap((v,i)=>permutations(a.filter((_,j)=>j!==i)).map(p=>[v,...p])):[[]];
 const perms=permutations([0,1,2,3]);
 const MODELS=perms.flatMap(w=>perms.map(p=>({weapon:w,place:p})));
 function rng(seed){let n=seed>>>0;return()=>{n+=0x6D2B79F5;let t=n;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
 function shuffle(a,random){const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;}
 function value(model,a,x,b){if(a==='suspect')return model[b][x];const suspect=model[a].indexOf(x);return b==='suspect'?suspect:model[b][suspect];}
 function holds(model,c){const v=value(model,c.a,c.x,c.b);return c.kind==='either'?c.values.includes(v):(v===c.y)===c.yes;}
 function solutions(clues){return MODELS.filter(model=>clues.every(c=>holds(model,c)));}
 function describe(c,themeId,seed=0){
  const C=M.forTheme(themeId);
  // Wording is stable across renders/reloads, but varies by case and clue.
  let style=2166136261;
  for(const char of JSON.stringify([seed,C.theme.id,c.kind,c.a,c.b,c.x,c.y,c.yes,c.values]))style=Math.imul(style^char.charCodeAt(0),16777619)>>>0;
  const pick=variants=>variants[style%variants.length];
  if(c.kind==='either'){
   if(c.a==='suspect'&&c.b==='weapon'){
    const person=C.SUSPECTS[c.x].name,w0=C.WEAPONS[c.values[0]],w1=C.WEAPONS[c.values[1]];
    return pick([
     `${person} toi mukanaan joko ${w0.object} tai ${w1.object}.`,
     `Silminnäkijä muisti kaksi vaihtoehtoa: ${person} kantoi mukanaan joko ${w0.object} tai ${w1.object}.`,
     `${person} saapui mukanaan jompikumpi näistä: ${w0.name.toLowerCase()} tai ${w1.name.toLowerCase()}.`,
     `Tutkinta rajasi vaihtoehdot kahteen: ${person} toi joko ${w0.object} tai ${w1.object}.`
    ]);
   }
   const entity=c.a==='suspect'?C.SUSPECTS[c.x]:C.WEAPONS[c.x],subject=entity.name,p0=C.PLACES[c.values[0]],p1=C.PLACES[c.values[1]],was=entity.plural?'olivat':'oli';
   if(c.a==='weapon')return pick([
    `${subject} ${was} joko ${p0.inside} tai ${p1.inside}.`,
    `${subject} löydettiin joko ${p0.from} tai ${p1.from}.`,
    `Mahdollisia löytöpaikkoja jäi kaksi: ${p0.name} ja ${p1.name}. Niistä jommastakummasta löytyi esine: ${subject.toLowerCase()}.`,
    `Tutkinnan mukaan ${subject.toLowerCase()} ${was} joko ${p0.inside} tai ${p1.inside}.`
   ]);
   return pick([
    `${subject} oli joko ${p0.inside} tai ${p1.inside}.`,
    `${subject} nähtiin joko ${p0.inside} tai ${p1.inside}.`,
    `Kaksi paikkaa sopii havaintoon: ${subject} oli joko ${p0.inside} tai ${p1.inside}.`,
    `Tutkinta rajasi olinpaikan kahteen: ${subject} oli joko ${p0.inside} tai ${p1.inside}.`
   ]);
  }
  if(c.a==='suspect'&&c.b==='weapon'){
   const person=C.SUSPECTS[c.x].name,w=C.WEAPONS[c.y];
   return c.yes?pick([
    `${person} toi mukanaan ${w.object}.`,
    `${person} saapui paikalle mukanaan ${w.name.toLowerCase()}.`,
    `Silminnäkijän mukaan ${person} kantoi mukanaan ${w.object}.`,
    `Varmistettu yhteys: ${person} ja ${w.name.toLowerCase()}.`,
    `Tutkinta yhdisti nämä kaksi: ${person} ja ${w.name.toLowerCase()}.`
   ]):pick([
    `${person} ei tuonut mukanaan ${w.part}.`,
    `Tämä pari suljettiin pois: ${person} ja ${w.name.toLowerCase()}.`,
    `Varma tieto: ${person} ei kantanut mukanaan ${w.part}.`,
    `Todisteet vahvistivat, ettei ${person} tuonut mukanaan ${w.part}.`,
    `Tutkinta kumosi tämän yhteyden: ${person} ja ${w.name.toLowerCase()}.`
   ]);
  }
  if(c.a==='weapon'&&c.b==='place'){
   const w=C.WEAPONS[c.x],p=C.PLACES[c.y],was=w.plural?'olivat':'oli',notWas=w.plural?'eivät olleet':'ei ollut';
   return c.yes?pick([
    `${w.name} ${w.plural?'löytyivät':'löytyi'} ${p.from}.`,
    `${w.name} ${was} ${w.plural?'kätkettyinä':'kätkettynä'} ${p.inside}.`,
    `${w.name} havaittiin ${p.inside}.`,
    `${w.name} ${was} piilossa ${p.inside}.`,
    `${w.name} löydettiin ${p.from}.`
   ]):pick([
    `${w.name} ${notWas} ${p.inside}.`,
    `Tutkijat sulkivat tämän yhteyden pois: ${w.name} ja ${p.name}.`,
    `Todisteet vahvistivat, ${w.plural?'etteivät':'ettei'} ${w.name.toLowerCase()} ${w.plural?'olleet':'ollut'} ${p.inside}.`,
    `Varma poissulku: ${w.name.toLowerCase()} ${notWas} ${p.inside}.`,
    `Paikkatutkinta varmisti: ${w.name.toLowerCase()} ${notWas} ${p.inside}.`
   ]);
  }
  const person=C.SUSPECTS[c.y].name,p=C.PLACES[c.x];
  return c.yes?pick([
   `${person} nähtiin ${p.inside}.`,
   `Varmistettu havainto: ${person} oli ${p.inside}.`,
   `${person} vietti tapahtumahetken ${p.inside}.`,
   `Silminnäkijä muisti varmasti: ${person} oli ${p.inside}.`,
   `Tutkintatiedot vahvistivat: ${person} oli ${p.inside}.`
  ]):pick([
   `${person} ei ollut ${p.inside}.`,
   `Alibi sulkee paikan pois: ${person} ei ollut ${p.inside}.`,
   `Tutkinta varmisti, ettei ${person} ollut ${p.inside}.`,
   `Varma poissulku: ${person} ja ${p.name}.`,
   `Havainnot kumosivat tämän yhteyden: ${person} ja ${p.name}.`
  ]);
 }
 function create(options={}){
  const seed=options.seed===undefined?(typeof crypto!=='undefined'&&crypto.getRandomValues?crypto.getRandomValues(new Uint32Array(1))[0]:Math.floor(Math.random()*4294967296)):options.seed>>>0;
  const theme=M.getTheme(options.themeId);
  const random=rng(seed),level=options.level==='easy'?'easy':'normal';
  const target=MODELS[Math.floor(random()*MODELS.length)],culprit=Math.floor(random()*4);
  const candidates=[];
  for(const [a,b] of M.PAIRS)for(let x=0;x<4;x++)for(let y=0;y<4;y++){
   const yes=value(target,a,x,b)===y;
   candidates.push({kind:'pair',a,b,x,y,yes});
  }
  if(level==='normal')for(const [a,b] of [['suspect','weapon'],['suspect','place'],['weapon','place']])for(let x=0;x<4;x++){
   const correct=value(target,a,x,b);
   for(let other=0;other<4;other++)if(other!==correct)candidates.push({kind:'either',a,b,x,values:shuffle([correct,other],random)});
  }
  // Every clue is true of target. Keep only clues which narrow the candidate set.
  let remaining=MODELS,clues=[];
  for(const c of shuffle(candidates,random)){
   const next=remaining.filter(model=>holds(model,c));
   if(next.length<remaining.length){clues.push(c);remaining=next;}
   if(remaining.length===1)break;
  }
  // Remove redundant clues, so the player has a compact, meaningful case file.
  for(let i=clues.length-1;i>=0;i--){const without=clues.filter((_,j)=>j!==i);if(solutions(without).length===1)clues=without;}
  if(solutions(clues).length!==1)throw Error('Tapauksen yksikäsitteisyyttä ei voitu varmistaa.');
  const crimeType=random()<.5?'weapon':'place';
  const crime={type:crimeType,value:target[crimeType][culprit]};
  return {version:1,mode:'solo',themeId:theme.id,seed,level,phase:'playing',title:theme.title,
   solution:{weapon:[...target.weapon],place:[...target.place],culprit},crime,clues,checked:clues.map(()=>false),notes:M.blankGrid(),memo:'',hints:[],attempts:0,tab:0,startedAt:Date.now(),finishedAt:null,
   accusation:{suspect:'',weapon:'',place:''},feedback:null};
 }
 function crimeText(s){const C=M.forTheme(s.themeId),placeIn=C.PLACES.map(x=>x.inside);return s.crime.type==='weapon'?`Tutkinta varmisti murha-aseen: ${C.WEAPONS[s.crime.value].name.toLowerCase()}. ${C.WEAPONS[s.crime.value].plural ? 'Niiden' : 'Sen'} mukanaan tuonut henkilö on syyllinen.`:`Murha tapahtui ${placeIn[s.crime.value]}. Siellä ollut henkilö on syyllinen.`;}
 function answer(s){return {suspect:s.solution.culprit,weapon:s.solution.weapon[s.solution.culprit],place:s.solution.place[s.solution.culprit]};}
 function matrix(s){return M.matrix({suspect:[0,1,2,3],weapon:s.solution.weapon,place:s.solution.place});}
 function accuse(s,a){
  if(s.phase!=='playing')throw Error('Tapaus on jo päättynyt.');
  if(!['suspect','weapon','place'].every(t=>Number.isInteger(a[t])&&a[t]>=0&&a[t]<4))throw Error('Valitse epäilty, ase ja paikka.');
  s.accusation={...a};s.attempts++;
  const correct=Object.entries(answer(s)).every(([t,v])=>a[t]===v);
  if(correct){s.phase='solved';s.finishedAt=Date.now();s.feedback=null;}
  else s.feedback='Syytös ei sovi kaikkiin vihjeisiin. Voit jatkaa tutkintaa ja yrittää uudelleen.';
  return correct;
 }
 function hint(s){
  if(s.phase!=='playing')throw Error('Tapaus on jo päättynyt.');
  const truth=matrix(s),candidates=[];
  truth.forEach((g,x)=>g.forEach((v,y)=>{if(s.notes[x][y]!==v)candidates.push({g:x,i:y,value:v});}));
  if(!candidates.length)return null;
  // Correct a conflicting note first; otherwise reveal a single confirmed match.
  const chosen=candidates.find(c=>s.notes[c.g][c.i]!==null)||candidates.find(c=>c.value)||candidates[0];
  s.notes[chosen.g][chosen.i]=chosen.value;
  const [a,b]=M.PAIRS[chosen.g],row=Math.floor(chosen.i/4),col=chosen.i%4;
  const clue={kind:'pair',a,b,x:row,y:col,yes:chosen.value};
  const result={...chosen,text:describe(clue,s.themeId,s.seed)};s.hints.push(result);return result;
 }
 return {create,solutions,holds,value,describe,crimeText,answer,matrix,accuse,hint};
});
