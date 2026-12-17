const assert=require('node:assert/strict'),M=require('../engine.js'),S=require('../solo-engine.js');
assert.equal(M.THEMES.length,6);const people=new Set(),places=new Set();
for(const t of M.THEMES){
 const c=M.forTheme(t.id);assert.equal(c.theme.id,t.id);
 for(const [type,items] of Object.entries({suspect:c.SUSPECTS,weapon:c.WEAPONS,place:c.PLACES})){
  assert.equal(items.length,4);assert.equal(new Set(items.map(x=>x.name)).size,4);
  for(const item of items){assert.ok(item.icon);assert.ok(item.short);if(type==='suspect'){assert.ok(!people.has(item.name));people.add(item.name)}if(type==='place'){assert.ok(!places.has(item.name));places.add(item.name)}if(type==='weapon'){assert.ok(item.object&&item.part)}if(type==='place')assert.ok(item.inside);}
 }
 for(const person of c.SUSPECTS){assert.equal(M.traitDetails(person).length,3);assert.ok(person.traits.hand&&person.traits.hair&&person.traits.eyes);}
 for(const weapon of c.WEAPONS){assert.equal(M.traitDetails(weapon).length,2);assert.ok(weapon.traits.weight&&weapon.traits.material);}
 for(const place of c.PLACES){assert.ok(place.description&&place.sceneAt);assert.equal(M.traitDetails(place).length,2);assert.ok(place.description.length>30);}
 for(const level of ['easy','normal','hard'])for(let seed=0;seed<30;seed++){
  const solo=S.create({themeId:t.id,level,seed});assert.equal(solo.themeId,t.id);assert.equal(solo.title,t.title);assert.equal(S.caseSolutions(solo).length,1);
  for(const clue of solo.clues.filter(c=>c.kind==='attribute')){
   const members=c.ITEMS[clue.b].flatMap((item,i)=>item.traits[clue.trait]===clue.traitValue?[i]:[]);
   assert.deepEqual(clue.members,members,'attribute does not match displayed cards');
   assert.ok(members.length>0&&members.length<4);
   if(level==='hard')assert.equal(members.length,2,'Hard traits must leave two candidates');
  }
  const fullText=solo.clues.map(clue=>S.describe(clue,t.id)).join(' ')+S.crimeText(solo)+(solo.statements||[]).map(st=>c.SUSPECTS[st.speaker].name+S.describe(st.claim,t.id)).join(' ');
  if(t.id!=='sumulahti')assert.ok(!/Kaarlo Korpela|Sinikka Salonen|Kuusirannan|Sumulahden/.test(fullText),'wrong catalog in '+t.id);
  assert.ok(c.SUSPECTS.some(x=>fullText.includes(x.name)));
  const hint=S.hint(solo);assert.ok(hint&&hint.text.length>15);
  assert.equal(S.accuse(solo,S.answer(solo)),true);
 }
 const multi=M.create(['A','B'],{themeId:t.id});assert.equal(multi.themeId,t.id);multi.phase='turn';
 M.read(multi,0,0,'suspect');M.read(multi,0,0,'weapon');const k=M.knowledge(multi);const i=k[0].findIndex(x=>x===true);M.share(multi,0,i,true);
 const f=multi.folders[0];assert.ok(multi.logs[0].text.includes(c.SUSPECTS[f.suspect].name));assert.ok(multi.logs[0].text.includes(c.WEAPONS[f.weapon].name));
 M.finishDeductions(multi);M.peek(multi,[{folder:0,type:'verdict'},{folder:1,type:'place'}]);M.next(multi);
 const guilty=multi.folders.findIndex(x=>x.verdict===1),a=multi.folders[guilty];assert.equal(M.accuse(multi,guilty,a.suspect,a.weapon,a.place),true);assert.ok(multi.logs[0].text.includes(c.SUSPECTS[a.suspect].name));
}
assert.equal(M.SUSPECTS[0].name,'Kaarlo Korpela');assert.equal(M.forTheme(undefined).theme.id,'sumulahti');
console.log('Themes: all 6 catalogs, 540 unique-solution solo cases, inflected clue names, theme-specific multiplayer logs and wins passed.');
