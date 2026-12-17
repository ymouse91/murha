(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./engine.js'):root.Murha);if(typeof module==='object'&&module.exports)module.exports=api;else root.MurhaSolo=api;})(typeof globalThis!=='undefined'?globalThis:this,function(M){
 'use strict';
 const permutations=a=>a.length?a.flatMap((v,i)=>permutations(a.filter((_,j)=>j!==i)).map(p=>[v,...p])):[[]];
 const perms=permutations([0,1,2,3]);
 const MODELS=perms.flatMap(w=>perms.map(p=>({weapon:w,place:p})));
 function rng(seed){let n=seed>>>0;return()=>{n+=0x6D2B79F5;let t=n;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
 function shuffle(a,random){const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;}
 function value(model,a,x,b){if(a==='suspect')return model[b][x];const suspect=model[a].indexOf(x);return b==='suspect'?suspect:model[b][suspect];}
 function holds(model,c){
  if(c.kind==='attribute')return c.members.includes(value(model,c.a,c.x,c.b))===c.yes;
  if(c.kind==='together')return model.place[c.suspect]===c.place&&value(model,'weapon',c.weapon,'place')===c.place;
  if(c.kind==='separate')return model.place[c.suspect]!==value(model,'weapon',c.weapon,'place');
  if(c.kind==='indirect')return c.form==='person'?model.weapon[c.suspect]===c.weapon:value(model,'place',c.place,'weapon')===c.weapon;
  if(c.kind==='xor')return holds(model,c.left)!==holds(model,c.right);
  if(c.kind==='implies')return !holds(model,c.left)||holds(model,c.right);
  const v=value(model,c.a,c.x,c.b);
  if(c.kind==='notTwo')return !c.values.includes(v);
  return c.kind==='either'?c.values.includes(v):(v===(c.kind==='scene'?c.place:c.y))===c.yes;
 }
 function solutions(clues){return MODELS.filter(model=>clues.every(c=>holds(model,c)));}
 function caseSolutions(s){
  const models=solutions(s.clues);
  if(!s.statements?.length)return models.map(m=>({...m,culprit:m[s.crime.type].indexOf(s.crime.value)}));
  return models.flatMap(m=>[0,1,2,3].filter(culprit=>s.statements.every(st=>holds(m,st.claim)===(st.speaker!==culprit))).map(culprit=>({...m,culprit})));
 }
 const GRIDS=MODELS.map(m=>M.matrix({suspect:[0,1,2,3],weapon:m.weapon,place:m.place}).flat());
 function deductionReport(clues){
  const supports=clues.map(c=>MODELS.flatMap((m,i)=>holds(m,c)?[i]:[]));
  let marks=Array(48).fill(null),rounds=0;
  for(let pass=0;pass<48;pass++){
   const next=[...marks];
   for(const support of supports){
    const valid=support.filter(i=>marks.every((v,j)=>v===null||GRIDS[i][j]===v));
    if(!valid.length)return {solved:false,rounds,marks:marks.filter(v=>v!==null).length};
    for(let j=0;j<48;j++)if(marks[j]===null&&valid.every(i=>GRIDS[i][j]===GRIDS[valid[0]][j]))next[j]=GRIDS[valid[0]][j];
   }
   if(next.every((v,j)=>v===marks[j]))break;
   marks=next;rounds++;
   if(marks.every(v=>v!==null))break;
  }
  return {solved:marks.every(v=>v!==null),rounds,marks:marks.filter(v=>v!==null).length};
 }

 function describe(c,themeId,seed=0){
  const C=M.forTheme(themeId);
  // Wording is stable across renders/reloads, but varies by case and clue.
  let style=2166136261;
  for(const char of JSON.stringify([seed,C.theme.id,c]))style=Math.imul(style^char.charCodeAt(0),16777619)>>>0;
  const pick=variants=>variants[style%variants.length];
  const statement=atom=>{
   if(atom.a==='suspect'&&atom.b==='weapon')return `${C.SUSPECTS[atom.x].name} toi mukanaan ${C.WEAPONS[atom.y].object}`;
   if(atom.a==='weapon')return `${C.WEAPONS[atom.x].name} ${C.WEAPONS[atom.x].plural?'olivat':'oli'} ${C.PLACES[atom.y].inside}`;
   return `${C.SUSPECTS[atom.y].name} oli ${C.PLACES[atom.x].inside}`;
  };
  if(c.kind==='scene'){
   const p=C.PLACES[c.place];
   if(c.a==='suspect')return `${C.SUSPECTS[c.x].name} ${c.yes?'nähtiin':'ei ollut'} ${p.sceneAt}.`;
   const w=C.WEAPONS[c.x];return `${w.name} ${c.yes?'löydettiin':'ei löydetty'} ${p.sceneAt}.`;
  }
  if(c.kind==='attribute'){
   if(c.b==='place'){
    const words={setting:{inside:['sisätilassa','ulkotilassa'],outside:['ulkotilassa','sisätilassa']},lighting:{bright:['valoisassa paikassa','hämärässä paikassa'],dim:['hämärässä paikassa','valoisassa paikassa']}};
    const subject=c.a==='suspect'?C.SUSPECTS[c.x].name:C.WEAPONS[c.x].name,was=c.a==='weapon'&&C.WEAPONS[c.x].plural?'olivat':'oli',notWas=c.a==='weapon'&&C.WEAPONS[c.x].plural?'eivät olleet':'ei ollut';
    return `${subject} ${c.yes?was:notWas} ${words[c.trait][c.traitValue][0]}.`;
   }
   const personWords={hand:{left:'vasenkätinen',right:'oikeakätinen'},hair:{grey:'harmaahiuksinen',brown:'ruskeahiuksinen',black:'mustahiuksinen',blond:'vaaleahiuksinen'},eyes:{blue:'sinisilmäinen',brown:'ruskeasilmäinen'}};
   const weaponWords={weight:{light:['kevyen','kevyttä'],medium:['keskipainoisen','keskipainoista'],heavy:['raskaan','raskasta']},material:{metal:['pääosin metallisen','pääosin metallista'],mixed:['useasta materiaalista valmistetun','useasta materiaalista valmistettua']}};
   let text;
   if(c.b==='suspect'){
    const subject=c.a==='place'?`${C.PLACES[c.x].inside} nähty henkilö`:`Henkilö, jonka mukana ${C.WEAPONS[c.x].plural?'olivat':'oli'} ${C.WEAPONS[c.x].name.toLowerCase()},`;
    text=`${subject} ${c.yes?'oli':'ei ollut'} ${personWords[c.trait][c.traitValue]}.`;
   }else{
    const words=weaponWords[c.trait][c.traitValue];
    text=c.a==='suspect'?`${C.SUSPECTS[c.x].name} ${c.yes?'toi mukanaan':'ei tuonut mukanaan'} ${words[c.yes?0:1]} ${c.yes?'aseen':'asetta'}.`:`${C.PLACES[c.x].from} ${c.yes?'löytyi':'ei löytynyt'} ${words[1]} asetta.`;
    if(c.a==='place'&&c.yes){const name={weight:{light:'kevyt',medium:'keskipainoinen',heavy:'raskas'},material:{metal:'pääosin metallinen',mixed:'useasta materiaalista valmistettu'}};text=`${C.PLACES[c.x].from} löytyi ${name[c.trait][c.traitValue]} ase.`;}
   }
   return text.charAt(0).toUpperCase()+text.slice(1);
  }
  if(c.kind==='xor')return `Näistä väitteistä täsmälleen toinen on tosi: ”${statement(c.left)}”; ”${statement(c.right)}”.`;
  if(c.kind==='implies')return `Ehtovihje: jos väite ”${statement(c.left)}” on tosi, myös väite ”${statement(c.right)}” on tosi.`;
  if(c.kind==='notTwo'){
   const subject=c.a==='suspect'?C.SUSPECTS[c.x]:C.WEAPONS[c.x],p0=C.PLACES[c.values[0]],p1=C.PLACES[c.values[1]],notWas=subject.plural?'eivät olleet':'ei ollut',nor=subject.plural?'eivätkä':'eikä';
   return pick([
    `${subject.name} ${notWas} ${p0.inside} ${nor} ${p1.inside}.`,
    `Kaksi paikkaa suljettiin pois: ${subject.name} ${notWas} ${p0.inside} ${nor} ${p1.inside}.`,
    `Tutkinta varmisti kaksi poissulkua: ${subject.name} ${notWas} ${p0.inside} ${nor} ${p1.inside}.`,
    `Varma tieto: ${subject.name} ${notWas} ${p0.inside} ${nor} ${p1.inside}.`
   ]);
  }
  if(c.kind==='separate'){
   const person=C.SUSPECTS[c.suspect].name,w=C.WEAPONS[c.weapon];
   return pick([
    `${person} ja ${w.name.toLowerCase()} olivat eri paikoissa.`,
    `${person} ei ollut samassa paikassa kuin ${w.name.toLowerCase()}.`,
    `Havainnot sijoittavat nämä eri paikkoihin: ${person} ja ${w.name.toLowerCase()}.`,
    `Tutkinta varmisti: ${person} ja ${w.name.toLowerCase()} olivat eri paikoissa.`
   ]);
  }
  if(c.kind==='indirect'){
   const w=C.WEAPONS[c.weapon];
   if(c.form==='person'){
    const person=C.SUSPECTS[c.suspect].name;
    return pick([
     `${person} nähtiin samassa paikassa kuin ${w.name.toLowerCase()}.`,
     `${person} oli siellä, mistä ${w.name.toLowerCase()} löydettiin.`,
     `${w.name} löydettiin samasta paikasta, jossa ${person} oli.`,
     `Tutkinta yhdisti paikan kautta nämä kaksi: ${person} ja ${w.name.toLowerCase()}. Henkilön ja esineen tapahtumapaikka oli sama.`
    ]);
   }
   const p=C.PLACES[c.place];
   return pick([
    `Henkilö, joka oli ${p.inside}, toi mukanaan ${w.object}.`,
    `${p.inside} nähty henkilö kantoi mukanaan ${w.object}.`,
    `${w.name} ${w.plural?'olivat':'oli'} sen henkilön mukana, joka nähtiin ${p.inside}.`,
    `Paikka yhdisti henkilön ja esineen: ${p.inside} ollut henkilö toi mukanaan ${w.object}.`
   ]);
  }
  if(c.kind==='together'){
   const person=C.SUSPECTS[c.suspect].name,w=C.WEAPONS[c.weapon],p=C.PLACES[c.place];
   return pick([
    `${person} ja ${w.name.toLowerCase()} olivat molemmat ${p.inside}.`,
    `${person} nähtiin ${p.inside}. Samasta paikasta löydettiin ${w.name.toLowerCase()}.`,
    `Kaksi havaintoa samasta paikasta: ${person} ja ${w.name.toLowerCase()} olivat ${p.inside}.`,
    `${person} oli ${p.inside}, ja myös ${w.name.toLowerCase()} löydettiin sieltä.`
   ]);
  }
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
    `${person} nähtiin kantamassa ${w.part}.`,
    `${C.SUSPECTS[c.x].at} oli mukanaan ${w.name.toLowerCase()}.`,
    ...(w.portable?[`${person} avasi reppunsa. Sisällä ${w.plural?'olivat':'oli'} ${w.name.toLowerCase()}.`]:[]),
    ...(w.pocket?[`${person} veti taskustaan esineen: ${w.name.toLowerCase()}.`]:[]),
    ...(w.action?[`${person} ${w.action}.`]:[]),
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
 function statementText(st,themeId,seed=0){
  const C=M.forTheme(themeId),c=st.claim;
  if(c.kind==='pair'&&c.a==='suspect'&&c.b==='weapon'&&c.x===st.speaker){const w=C.WEAPONS[c.y];return c.yes?`Toin mukanani ${w.object}.`:`En tuonut mukanani ${w.part}.`;}
  if(c.kind==='pair'&&c.a==='place'&&c.b==='suspect'&&c.y===st.speaker)return `${c.yes?'Olin':'En ollut'} ${C.PLACES[c.x].inside}.`;
  return describe(c,themeId,seed);
 }
 function create(options={}){
  const seed=options.seed===undefined?(typeof crypto!=='undefined'&&crypto.getRandomValues?crypto.getRandomValues(new Uint32Array(1))[0]:Math.floor(Math.random()*4294967296)):options.seed>>>0;
  const theme=M.getTheme(options.themeId);
  const random=rng(seed),level=['easy','normal','hard'].includes(options.level)?options.level:'normal';
  const target=MODELS[Math.floor(random()*MODELS.length)],culprit=Math.floor(random()*4);
  const candidates=[];
  for(const [a,b] of M.PAIRS)for(let x=0;x<4;x++)for(let y=0;y<4;y++){
   const yes=value(target,a,x,b)===y;
   candidates.push({kind:'pair',a,b,x,y,yes});
  }
  if(level!=='easy')for(const [a,b] of [['suspect','weapon'],['suspect','place'],['weapon','place']])for(let x=0;x<4;x++){
   const correct=value(target,a,x,b);
   for(let other=0;other<4;other++)if(other!==correct)candidates.push({kind:'either',a,b,x,values:shuffle([correct,other],random)});
  }
  if(level!=='easy')for(let suspect=0;suspect<4;suspect++)candidates.push({kind:'together',suspect,weapon:target.weapon[suspect],place:target.place[suspect]});
  if(level!=='easy'){
   for(const a of ['suspect','weapon'])for(let x=0;x<4;x++){
    const excluded=[0,1,2,3].filter(y=>value(target,a,x,'place')!==y);
    for(let i=0;i<3;i++)candidates.push({kind:'notTwo',a,b:'place',x,values:excluded.filter((_,j)=>i!==j)});
   }
   for(let suspect=0;suspect<4;suspect++)for(let weapon=0;weapon<4;weapon++){
    if(target.weapon[suspect]!==weapon)candidates.push({kind:'separate',suspect,weapon});
    else candidates.push({kind:'indirect',form:'person',suspect,weapon});
   }
   for(let weapon=0;weapon<4;weapon++)candidates.push({kind:'indirect',form:'place',weapon,place:value(target,'weapon',weapon,'place')});
  }
  if(level!=='easy')for(const [type,items] of [['suspect',theme.suspects],['weapon',theme.weapons],['place',theme.places]]){
   for(const trait of Object.keys(items[0].traits))for(const traitValue of new Set(items.map(item=>item.traits[trait]))){
    const members=items.flatMap((item,i)=>item.traits[trait]===traitValue?[i]:[]);
    // Shared properties are useful for chains of reasoning; properties common
    // to everyone (or no one) reveal nothing and are never offered as clues.
    if(members.length===4||(level==='hard'&&members.length!==2))continue;
    for(const a of type==='suspect'?['weapon','place']:type==='weapon'?['suspect','place']:['suspect','weapon'])for(let x=0;x<4;x++){
     candidates.push({kind:'attribute',a,b:type,x,trait,traitValue,members,yes:members.includes(value(target,a,x,type))});
    }
   }
  }
  if(level!=='easy')for(const a of ['suspect','weapon'])for(let x=0;x<4;x++)for(let place=0;place<4;place++)candidates.push({kind:'scene',a,b:'place',x,place,yes:value(target,a,x,'place')===place});
  const family=c=>c.kind==='pair'?(c.yes?'positive':'negative'):c.kind==='attribute'?(c.b==='suspect'?'personTrait':c.b==='weapon'?'weaponTrait':'placeTrait'):c.kind;
  const count=cs=>cs.reduce((n,c)=>{n[family(c)]++;return n;},{positive:0,negative:0,either:0,together:0,notTwo:0,separate:0,indirect:0,xor:0,implies:0,personTrait:0,weaponTrait:0,placeTrait:0,scene:0});
  // Each case uses a small selection of clue families, rather than letting the
  // much larger pools of disjunctions and compound statements dominate the file.
  const extras=shuffle(['notTwo','separate','indirect','scene','either'],random);
  const wanted=level==='easy'?[]:level==='hard'?['personTrait','weaponTrait',extras[0],extras[1]]:['placeTrait','scene',random()<.5?'personTrait':'weaponTrait',extras[0]];
  if(level==='hard')return createTestimony({seed,theme,target,culprit,candidates,random});
  let clues=[],bestScore=Infinity,report=null;
  for(let attempt=0;attempt<128;attempt++){
   let remaining=MODELS,chosen=[],stuck=false;
   const pool=shuffle(candidates,random);
   while(remaining.length>1){
    const n=count(chosen),groups=shuffle(['positive','negative',...wanted],random);
    groups.sort((a,b)=>{
     const priority=g=>level==='hard'&&['personTrait','weaponTrait'].includes(g)&&!n[g]?-1:n[g];
     return priority(a)-priority(b);
    });
    let found=false;
    for(const group of groups){
     if(!['positive','negative'].includes(group)&&n[group]>=1)continue;
     for(const c of pool.filter(c=>family(c)===group&&!chosen.includes(c))){
      const next=remaining.filter(model=>holds(model,c));
      if(next.length<remaining.length){chosen.push(c);remaining=next;found=true;break;}
     }
     if(found)break;
    }
    if(!found){stuck=true;break;}
   }
   if(stuck)continue;
   for(let i=chosen.length-1;i>=0;i--){const without=chosen.filter((_,j)=>j!==i);if(solutions(without).length===1)chosen=without;}
   const n=count(chosen),missing=wanted.filter(g=>!n[g]).length;
   const reasoning=deductionReport(chosen);
   const lookups=chosen.filter(c=>c.kind==='attribute'||c.kind==='scene').length;
   if(!reasoning.solved||(level==='normal'&&lookups<2)||(level==='easy'&&reasoning.rounds>2))continue;
   reasoning.lookups=lookups;
   const score=100*(!n.positive+!n.negative)+10*Math.abs(n.positive-n.negative)+20*missing;
   if(score<bestScore){clues=chosen;bestScore=score;report=reasoning;}
   if(score===0)break;
  }
  clues=shuffle(clues,random);
  if(solutions(clues).length!==1)throw Error('Tapauksen yksikäsitteisyyttä ei voitu varmistaa.');
  const crimeType=random()<.5?'weapon':'place';
  const crime={type:crimeType,value:target[crimeType][culprit],style:random()<.65?'scene':'direct'};
  return {version:1,mode:'solo',themeId:theme.id,seed,level,phase:'playing',title:theme.title,
   difficulty:{method:level==='easy'?'direct':'chain',...report},solution:{weapon:[...target.weapon],place:[...target.place],culprit},crime,clues,checked:clues.map(()=>false),notes:M.blankGrid(),memo:'',hints:[],attempts:0,tab:0,startedAt:Date.now(),finishedAt:null,
   accusation:{suspect:'',weapon:'',place:''},feedback:null};
 }
 function createTestimony({seed,theme,target,culprit,candidates,random}){
  const pairs=candidates.filter(c=>c.kind==='pair');
  const evidencePool=candidates.filter(c=>!['either','together'].includes(c.kind));
  for(let attempt=0;attempt<256;attempt++){
   const statements=[0,1,2,3].map(speaker=>{const base=pairs[Math.floor(random()*pairs.length)];return {speaker,claim:{...base,yes:speaker===culprit?!base.yes:base.yes}};});
   if(new Set(statements.map(st=>JSON.stringify(st.claim))).size!==4)continue;
   const s={version:1,mode:'solo',themeId:theme.id,seed,level:'hard',phase:'playing',title:theme.title,
    solution:{weapon:[...target.weapon],place:[...target.place],culprit},crime:{type:'testimony'},statements,statementChecked:[false,false,false,false],
    clues:[],checked:[],notes:M.blankGrid(),memo:'',hints:[],attempts:0,tab:0,startedAt:Date.now(),finishedAt:null,accusation:{suspect:'',weapon:'',place:''},feedback:null};
   let possible=caseSolutions(s);
   if(possible.length<2)continue;
   // Use actual shared attributes, descriptions and plain observations, then
   // require the witness accounts to remain necessary for the complete solution.
   const pool=shuffle(evidencePool,random);
   pool.sort((a,b)=>(a.kind==='attribute'?0:1)-(b.kind==='attribute'?0:1));
   for(const clue of pool){const next=possible.filter(m=>holds(m,clue));if(next.length&&next.length<possible.length){s.clues.push(clue);possible=next;}if(possible.length===1)break;}
   if(possible.length!==1||solutions(s.clues).length<2)continue;
   for(let i=s.clues.length-1;i>=0;i--){const clues=s.clues.filter((_,j)=>j!==i);if(caseSolutions({...s,clues}).length===1)s.clues=clues;}
   if(s.clues.length<2||!s.clues.some(c=>c.kind==='attribute'))continue;
   // No account may be refuted by the certain evidence alone; the witness
   // accounts must be compared to find the liar.
   const evidenceModels=solutions(s.clues);
   if(statements.some(st=>!evidenceModels.some(m=>holds(m,st.claim))))continue;
   s.checked=s.clues.map(()=>false);s.difficulty={method:'testimony',hypotheses:4,modelsWithoutStatements:solutions(s.clues).length};
   return s;
  }
  throw Error('Lausuntotapauksen muodostaminen epäonnistui.');
 }
 function crimeText(s){if(s.statements?.length)return 'Murhaaja valehtelee omassa lausunnossaan. Kolme muuta epäiltyä puhuvat totta. Tutkinnan todisteet ovat varmoja. Päättele lausunnoista, kuka valehtelee.';const C=M.forTheme(s.themeId),placeIn=C.PLACES.map(x=>x.inside);return s.crime.type==='weapon'?`Tutkinta varmisti murha-aseen: ${C.WEAPONS[s.crime.value].name.toLowerCase()}. ${C.WEAPONS[s.crime.value].plural ? 'Niiden' : 'Sen'} mukanaan tuonut henkilö on syyllinen.`:(s.crime.style==='scene'?`Ruumis löydettiin ${C.PLACES[s.crime.value].sceneAt}. Siellä ollut henkilö on syyllinen.`:`Murha tapahtui ${placeIn[s.crime.value]}. Siellä ollut henkilö on syyllinen.`);}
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
 return {create,solutions,caseSolutions,deductionReport,holds,value,describe,statementText,crimeText,answer,matrix,accuse,hint};
});
