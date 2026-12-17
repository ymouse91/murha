(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.MurhaThemes=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 function theme(id,title,label,summary,suspects,weapons,places){
  return {id,title,label,summary,
   suspects:suspects.map(([name,job,description,icon])=>({name,title:job,description,icon,short:name.split(' ')[0]})),
   weapons:weapons.map(([name,short,icon,object,part,lines])=>({name,short,icon,object,part,...(lines?{lines}:{})})),
   places:places.map(([name,short,icon,inside,lines])=>({name,short,icon,inside,...(lines?{lines}:{})}))};
 }
 const THEMES=[
  theme('sumulahti','Sumulahden salaisuus','Sumulahti','Sumu on laskeutunut järvelle. Kartanolla yksi tuoli jää tyhjäksi. Neljä epäiltyä vaikenee — kuka löytää totuuden?',[
   ['Kaarlo Korpela','Kauppaneuvos','Kartanon isäntä. Monta rautaa tulessa, vielä useampi salaisuus.','hat'],
   ['Sinikka Salonen','Kunnanjohtaja','Tietää kylän asiat ennen muita. Myös ne, joita ei saisi tietää.','glasses'],
   ['Reijo Routa','Urakoitsija','Hoitaa hommat ja hävittää jäljet. Lasku tulee myöhemmin.','tools'],
   ['Aila Aarnio','Kartanonrouva','Vieraanvarainen viimeiseen asti. Kenen viimeiseen, sitä ei tiedetä.','pearl']],
   [['Perintöpuukko','Puukko','knife','perintöpuukon','perintöpuukkoa'],['Valurautapannu','Pannu','pan','valurautapannun','valurautapannua'],['Halkomakirves','Kirves','axe','halkomakirveen','halkomakirvestä'],['Hirvikivääri','Kivääri','rifle','hirvikiväärin','hirvikivääriä']],
   [['Kuusirannan savusauna','Savusauna','sauna','Kuusirannan savusaunassa',['Savu-','sauna']],['Korpelan kartano','Kartano','house','Korpelan kartanossa'],['Sumulahden venelaituri','Laituri','pier','Sumulahden venelaiturilla'],['Vanha tanssilava','Tanssilava','music','Vanhalla tanssilavalla',['Tanssi-','lava']]]),
  theme('taloyhtio','Taloyhtiön viimeinen kokous','Taloyhtiön kokous','Puheenjohtaja löydetään kuolleena juuri ennen päätöstä parvekelasien väristä. Ensimmäistä kertaa kokous päättyy aikataulussa.',[
   ['Pentti Pykälä','Isännöitsijä','Tunteenpurkaukset käsitellään vain kirjallisella lomakkeella.','hat'],
   ['Ritva Räsänen','Hallituksen jäsen','Vastusti remonttia ennen kuin tiesi, mitä remontoidaan.','glasses'],
   ['Jorma Jakoavain','Huoltomies','Tietää, mihin kaikki avaimet sopivat. Ei kerro, missä ne ovat.','tools'],
   ['Sylvi Sälekaihdin','Naapurustovahti','Ei kyttää. Seuraa vain poikkeuksellisen tarkasti.','pearl']],
   [['Messinkinen ovipumppu','Ovipumppu','door','messinkisen ovipumpun','messinkistä ovipumppua',['Ovi-','pumppu']],['Valurautainen saunakiulu','Kiulu','bucket','valurautaisen saunakiulun','valurautaista saunakiulua'],['Kadonnut momenttiavain','Avain','wrench','kadonneen momenttiavaimen','kadonnutta momenttiavainta'],['Palkintopokaali','Pokaali','trophy','palkintopokaalin','palkintopokaalia']],
   [['Taloyhtiön kerhohuone','Kerhotila','house','taloyhtiön kerhohuoneessa',['Kerho-','tila']],['B-rapun pesutupa','Pesutupa','bucket','B-rapun pesutuvassa',['Pesu-','tupa']],['Lukittu pyöräkellari','Kellari','lock','lukitussa pyöräkellarissa'],['Roskakatoksen takahuone','Roskakatos','shed','roskakatoksen takahuoneessa',['Roska-','katos']]]),
  theme('juhannus','Juhannus, jota ei muistella','Juhannus','Mökkiseurueen isäntä löytyy kuolleena. Jokainen vakuuttaa olleensa saunassa, vaikka sauna oli lämmittämättä.',[
   ['Kari Käristys','Grillimestari','Puolustaa kuivaa makkaraa sanomalla sitä savustetuksi.','hat'],
   ['Sari Sattumalta','Serkku','Sattui juuri paikalle. Kuten kolmena edellisenäkin juhannuksena.','glasses'],
   ['Seppo Sihaus','Saunamajuri','Löylyvuoroista ei neuvotella. Niistä ilmoitetaan.','tools'],
   ['Veikko Vastatuuli','Naapuri','Kuuli kaiken vastarannalle. Myös sen, mitä ei sanottu.','pearl']],
   [['Muurinpohjapannu','Pannu','pan','muurinpohjapannun','muurinpohjapannua'],['Ruostunut ankkuri','Ankkuri','anchor','ruostuneen ankkurin','ruostunutta ankkuria'],['Halkomakiila','Kiila','axe','halkomakiilan','halkomakiilaa'],['Mökkitikan pokaali','Pokaali','trophy','mökkitikan pokaalin','mökkitikan pokaalia']],
   [['Niemennokan grillikatos','Grillikatos','house','Niemennokan grillikatoksessa',['Grilli-','katos']],['Kallellaan oleva venevaja','Venevaja','shed','kallellaan olevassa venevajassa',['Vene-','vaja']],['Savuinen rantasauna','Sauna','sauna','savuisessa rantasaunassa'],['Hyttysniemen laituri','Laituri','pier','Hyttysniemen laiturilla']]),
  theme('kunta','Kunnanjohtajan jäähyväiskahvit','Jäähyväiskahvit','Kunnanjohtajan läksiäiset muuttuvat rikostutkinnaksi. Tarjolla on seitsemää sorttia, mutta kukaan ei koske kuivakakkuun.',[
   ['Terttu Taseluku','Talousjohtaja','Kaikki täsmää, kunhan viimeistä saraketta ei avaa.','glasses'],
   ['Harri Hanke','Hankepäällikkö','Hanke on valmis heti, kun sille saadaan jatkorahoitus.','hat'],
   ['Pirkko Pannu','Kahvionhoitaja','Tietää, kuka otti viimeisen pullan. Ei anna anteeksi.','pearl'],
   ['Kimmo Kalvosulkeinen','Konsultti','Lupasi kirkastaa tilannekuvan. Himmenti sen sijaan valot.','tools']],
   [['Kristallinen maljakko','Maljakko','vase','kristallisen maljakon','kristallista maljakkoa'],['Kivinen paperipaino','Paino','weight','kivisen paperipainon','kivistä paperipainoa'],['Hopeinen kahvipannu','Pannu','pot','hopeisen kahvipannun','hopeista kahvipannua'],['Avajaisten juhlasakset','Sakset','scissors','avajaisten juhlasakset','avajaisten juhlasaksia']],
   [['Valtuustosali','Sali','house','valtuustosalissa'],['Arkistokellari','Arkisto','folder','arkistokellarissa'],['Henkilöstön kahvihuone','Kahvitila','pot','henkilöstön kahvihuoneessa',['Kahvi-','tila']],['Keskeneräinen elämyskeskus','Keskus','shed','keskeneräisessä elämyskeskuksessa']]),
  theme('korpivaara','Kuolema Korpivaaran ladulla','Korpivaaran latu','Hiihtokeskuksen omistaja löydetään kuolleena ennen kauden avajaisia. Lunta ei ole, mutta selityksiä riittää.',[
   ['Lasse Latu','Hiihto-opettaja','Ohjaa kaikki alamäkeen. Joskus myös talousasiat.','hat'],
   ['Sirkka Side','Välinevuokraaja','Muistaa jokaisen palauttamatta jääneen sauvan.','glasses'],
   ['Toni Tunturi','Après-ski-laulaja','Alibi oli playbackia, kuten koko toinen setti.','music'],
   ['Eero Eturinne','Lomamökkikeisari','Myy rinnepaikkoja myös tasaiselta maalta.','tools']],
   [['Katkennut suksisauva','Sauva','ski','katkenneen suksisauvan','katkennutta suksisauvaa'],['Suksien huoltorauta','Rauta','iron','suksien huoltoraudan','suksien huoltorautaa'],['Jäinen lumetusputki','Putki','pipe','jäisen lumetusputken','jäistä lumetusputkea'],['Poronsarvitrofee','Trofee','antler','poronsarvitrofeen','poronsarvitrofeeta']],
   [['Hissin konehuone','Konehuone','tools','hissin konehuoneessa',['Kone-','huone']],['Välinevuokraamo','Vuokraamo','ski','välinevuokraamossa',['Vuok-','raamo']],['Hiljainen rinneravintola','Ravintola','house','hiljaisessa rinneravintolassa',['Ravin-','tola']],['Presidenttisviitin sauna','Sauna','sauna','presidenttisviitin saunassa']]),
  theme('koivulava','Viimeinen valssi Koivulavalla','Koivulavan valssi','Tanssilavan omistaja löytyy kuolleena kesken tangokilpailun. Orkesteri jatkaa, koska keikkasopimuksessa ei mainita murhaa.',[
   ['Tellervo Tahti','Tangokuningatar','Kruunu on aito. Vaikeneminen harjoiteltua.','pearl'],
   ['Reino Rytmi','Haitaristi','Soittaa korvakuulolta. Kuulee myös seinän läpi.','music'],
   ['Arto Armo','Järjestyksenvalvoja','Päättää, kuka pääsee sisään ja kuka pääsee helpolla.','hat'],
   ['Marjatta Sinappi','Makkaramyyjä','Vahva sinappi on hänen lievin mielipiteensä.','glasses']],
   [['Pronssinen tangopokaali','Pokaali','trophy','pronssisen tangopokaalin','pronssista tangopokaalia'],['Raskas mikrofonijalusta','Mikkijalka','mic','raskaan mikrofonijalustan','raskasta mikrofonijalustaa',['Mikki-','jalka']],['Rautainen kenkälesti','Lesti','shoe','rautaisen kenkälestin','rautaista kenkälestiä'],['Valurautainen vohvelirauta','Rauta','iron','valurautaisen vohveliraudan','valurautaista vohvelirautaa']],
   [['Orkesterin takahuone','Takahuone','music','orkesterin takahuoneessa',['Taka-','huone']],['Lippukassan koppi','Lippukassa','ticket','lippukassan kopissa',['Lippu-','kassa']],['Pukuhuone','Pukutila','house','pukuhuoneessa',['Puku-','tila']],['Makkarakioski','Kioski','shed','makkarakioskissa']])
 ];
 function get(id){return THEMES.find(t=>t.id===id)||THEMES[0];}
 const placeFrom={
  sumulahti:['Kuusirannan savusaunasta','Korpelan kartanosta','Sumulahden venelaiturilta','Vanhalta tanssilavalta'],
  taloyhtio:['taloyhtiön kerhohuoneesta','B-rapun pesutuvasta','lukitusta pyöräkellarista','roskakatoksen takahuoneesta'],
  juhannus:['Niemennokan grillikatoksesta','kallellaan olevasta venevajasta','savuisesta rantasaunasta','Hyttysniemen laiturilta'],
  kunta:['valtuustosalista','arkistokellarista','henkilöstön kahvihuoneesta','keskeneräisestä elämyskeskuksesta'],
  korpivaara:['hissin konehuoneesta','välinevuokraamosta','hiljaisesta rinneravintolasta','presidenttisviitin saunasta'],
  koivulava:['orkesterin takahuoneesta','lippukassan kopista','pukuhuoneesta','makkarakioskista']
 };
 THEMES.forEach(t=>{t.places.forEach((p,i)=>{p.from=placeFrom[t.id][i];});t.weapons.forEach(w=>{w.plural=/sakset$/i.test(w.name);});});
 const TRAITS={
  hand:{left:'Vasenkätinen',right:'Oikeakätinen'},
  hair:{grey:'Harmaat hiukset',brown:'Ruskeat hiukset',black:'Mustat hiukset',blond:'Vaaleat hiukset'},
  eyes:{blue:'Siniset silmät',brown:'Ruskeat silmät'},
  weight:{light:'Kevyt',medium:'Keskipainoinen',heavy:'Raskas'},
  material:{metal:'Pääosin metallia',mixed:'Useita materiaaleja'},
  setting:{inside:'Sisätila',outside:'Ulkotila'},lighting:{bright:'Valoisa',dim:'Hämärä'}
 };
 // Attributes belong to each catalog item and stay fixed across generated cases.
 const weights=[['light','heavy','medium','heavy'],['medium','heavy','medium','light'],['heavy','heavy','medium','light'],['medium','heavy','medium','light'],['light','medium','heavy','medium'],['medium','heavy','medium','heavy']];
 const materials=[['mixed','metal','mixed','mixed'],['metal','metal','metal','metal'],['metal','metal','metal','mixed'],['mixed','metal','metal','metal'],['mixed','metal','metal','mixed'],['metal','mixed','metal','mixed']];
 THEMES.forEach((t,n)=>{
  t.suspects.forEach((p,i)=>{p.traits={hand:(i+n)%2?'right':'left',hair:['grey','brown','black','blond'][(i+n)%4],eyes:(i+Math.floor(n/2))%4<2?'blue':'brown'};});
  t.weapons.forEach((w,i)=>{w.traits={weight:weights[n][i],material:materials[n][i]};});
 });
 const scenes=[
  [['inside','dim','Kiuas hohkaa lämpöä. Savun tuoksu tarttuu seiniin.','kiukaan lämmössä'],['inside','bright','Kristallikruunu valaisee salia. Lattia narisee jokaisella askeleella.','kristallikruunun alla'],['outside','bright','Veneet kolisevat laituria vasten. Rannassa narisee kiinnitysköysi.','veneköysien vieressä'],['outside','dim','Levysoitin on vaiennut. Tyhjän lavan yllä riippuu värivaloja.','tanssilavan värivalojen alla']],
  [['inside','bright','Kokouspöydälle on jätetty pino pöytäkirjoja. Kukaan ei tunnusta lukeneensa niitä.','pöytäkirjapinon vieressä'],['inside','bright','Pesukone jyskyttää linkousta. Kuivausnarulla roikkuu yksinäinen sukka.','jyskyttävän pesukoneen vieressä'],['inside','dim','Pyörät nojaavat betoniseinään. Ilmassa haisee ketjuöljy.','ketjuöljyn hajuisessa tilassa'],['inside','dim','Jäteastioiden takainen huoltohuone on täynnä pahvilaatikoita.','pahvilaatikoiden keskellä']],
  [['outside','bright','Grillistä nousee makkaran tuoksu. Pöydällä on kolme pulloa sinappia.','makkarantuoksuisen grillin vieressä'],['inside','dim','Airot on nostettu seinälle. Kallellaan oleva ovi hankaa lattiaa.','seinälle nostettujen airojen luona'],['inside','bright','Lauteet ovat märät ja kiuas on kylmä. Löylyvuorolista on silti täynnä.','märillä saunanlauteilla'],['outside','dim','Hyttysverkko lepattaa laiturin päässä. Vesi lipoo tolppia.','lepattavan hyttysverkon luona']],
  [['inside','bright','Valtuutettujen mikrofonit odottavat puhujia. Seinällä on kunnan vaakuna.','kunnan vaakunan alla'],['inside','dim','Mappeja kohoaa lattiasta kattoon. Yhdessä hyllyssä lukee Salaiset, mutta ilman lukkoa.','lattiasta kattoon kohoavien mappien keskellä'],['inside','bright','Kahvinkeitin porisee ja pöydälle on jäänyt kuivakakku.','porisevan kahvinkeittimen vieressä'],['inside','dim','Telineet peittävät keskeneräisen seinän. Avajaisnauha on sentään jo ostettu.','rakennustelineiden keskellä']],
  [['inside','dim','Hissin moottori jylisee. Seinällä roikkuu huolto-ohje vuodelta 1987.','jylisevän hissimoottorin vieressä'],['inside','bright','Monot odottavat hyllyissä. Tiskillä on palauttamatta jääneiden sauvojen lista.','monohyllyjen välissä'],['inside','bright','Panoraamaikkunasta näkyy rinne. Baaritiskillä odottaa koskematon kaakao.','panoraamaikkunan ääressä'],['inside','dim','Saunanlauteet tuoksuvat katajalle. Kultainen löylykauha on ketjulla kiinni seinässä.','katajantuoksuisilla lauteilla']],
  [['inside','dim','Nuottitelineet täyttävät huoneen. Nurkassa lepää haitarin kotelo.','nuottitelineiden keskellä'],['inside','bright','Lippurullat ovat järjestyksessä. Kassakone kilisee viimeisen asiakkaan jälkeen.','kilisevän kassakoneen luona'],['inside','dim','Peilin reunaa kiertävät hehkulamput. Tuolille on jäänyt paljettitakki.','paljettitakin vieressä'],['outside','bright','Makkarakattila höyryää. Luukulla odottaa jono, vaikka tanssit ovat jo loppuneet.','höyryävän makkarakattilan vieressä']]
 ];
 THEMES.forEach((t,n)=>t.places.forEach((p,i)=>{const [setting,lighting,description,at]=scenes[n][i];p.traits={setting,lighting};p.description=description;p.sceneAt=at;}));
 // Only actions that clearly identify the listed weapon are used as evidence.
 const actions={knife:'veisteli kaarnavenettä perintöpuukolla',pan:'kolisteli valurautapannua',axe:'hakkasi halkoja halkomakirveellä',rifle:'puhdisti hirvikivääriä',bucket:'kantoi saunakiulua',wrench:'kiristi pulttia momenttiavaimella',anchor:'nosti ruostunutta ankkuria',scissors:'leikkasi nauhaa juhlasaksilla',mic:'sääti mikrofonijalustaa'};
 THEMES.forEach(t=>t.weapons.forEach(w=>{if(actions[w.icon])w.action=actions[w.icon];if(w.icon==='pan')w.action='kolisteli '+w.part;if(w.icon==='axe'&&!w.name.toLowerCase().includes('kirves'))w.action='naputteli '+w.part;w.pocket=['knife','scissors'].includes(w.icon);w.portable=['knife','scissors','wrench','shoe','weight','ski'].includes(w.icon);}));
 const atNames=[['Kaarlolla','Sinikalla','Reijolla','Ailalla'],['Pentillä','Ritvalla','Jormalla','Sylvillä'],['Karilla','Sarilla','Sepolla','Veikolla'],['Tertulla','Harrilla','Pirkolla','Kimmolla'],['Lassella','Sirkalla','Tonilla','Eerolla'],['Tellervolla','Reinolla','Artolla','Marjatalla']];
 THEMES.forEach((t,n)=>t.suspects.forEach((p,i)=>{p.at=atNames[n][i];}));
 function details(item){return Object.entries(item.traits||{}).map(([key,value])=>TRAITS[key][value]);}
 return {list:THEMES,get,traits:TRAITS,details};

});
