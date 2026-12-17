# Murha! — Sumulahden salaisuus

Verkkoversio: **https://ymouse91.github.io/murha/**

Paikallinen, asennettava PWA-päättelypeli. Yksinpelissä ratkaiset suomenkielisen vihjepulman; moninpelissä 2–4 pelaajaa käyttävät samaa laitetta vuorotellen. Ei palvelinpuolen pelitilaa tai ulkoisia riippuvuuksia.

## Tapausteemat

Molempien pelitilojen aloituksessa on **Tapaus**-valinta. Jokaisessa teemassa on neljä omaa epäiltyä, neljä asetta ja neljä paikkaa sekä lyhyt humoristinen taustatarina:

- Sumulahden salaisuus
- Taloyhtiön viimeinen kokous
- Juhannus, jota ei muistella
- Kunnanjohtajan jäähyväiskahvit
- Kuolema Korpivaaran ladulla
- Viimeinen valssi Koivulavalla

Teema tallentuu pelin mukana. Saman ryhmän uusinta ja uusi yksinpelitapaus jatkavat valitussa teemassa. Vaihda teemaa pelitilavalikon kautta. Vanha tallennus, jossa ei ole teematunnusta, käyttää Sumulahden alkuperäisiä nimiä.

`themes.js` sisältää hahmot, esineet, paikat, suomen taivutusmuodot ja ruudukon lyhyet nimilaput. Ruudukoissa käytetään hallittuja, korkeintaan kaksirivisiä nimilappuja. Täydet nimet ja hahmokuvaukset löytyvät molemmissa pelitiloissa avattavasta **Epäillyt, aseet ja paikat** -luettelosta. Todisteet, syytökset ja tapahtumaloki käyttävät täydellisiä nimiä.

Teematestit:

```powershell
node test/themes.test.cjs
node test/themes-browser.test.cjs
```

Testit tarkistavat teemojen tiedot ja 540 yksinpelitapauksen yksikäsitteisyyden sekä molemmat pelitilat Chromiumilla ja WebKitillä. Selainvarmistus mittaa kaikkien näkyvien nimilappujen tekstirajat, jotta teksti ei leikkaudu tai valu ruudukon ulkopuolelle puhelimen ja iPadin eri näyttökoissa.

## Yksinpeli

Valitse aloitusnäkymästä **Yksinpeli**, sitten **Helppo**, **Tavallinen** tai **Vaikea** ja **Uusi yksinpelitapaus**. Jos moninpeli on kesken, yläpalkin **Valitse pelitila** -painike avaa valinnan. Kummallakin pelitilalla on erillinen tallennus, joten niiden välillä voi vaihtaa menettämättä edistymistä.

Jokaisella epäillyllä on eri ase ja eri paikka. Helppo taso käyttää suoria myönteisiä ja kielteisiä vihjeitä. Tavallisella tasolla ratkaisuun tarvitaan myös ominaisuuksien ja paikkakuvausten tulkitsemista. Henkilöiden, aseiden ja paikkojen ominaisuudet sekä kuvaukset näkyvät avattavassa luettelossa. Rikosvihje kertoo aseen tai paikan; paikka voidaan tunnistaa myös kuvauksen yksityiskohdasta.

Vaikealla tasolla tutkinnan todisteet ovat tosia, mutta neljästä epäillystä kukin antaa yhden nimetyn lausunnon. Murhaajan lausunto on epätosi ja kolmen muun tosi. Generaattori tarkistaa kaikki 576 jakaumaa ja neljä mahdollista valehtelijaa: vain yksi kokonainen jakauma ja syyllinen saa sopia tietoihin. Lausuntoja tarvitaan myös yhteyksien ratkaisemiseen, eikä todistusaineisto yksin saa kumota yhdenkään epäillyn lausuntoa. Ratkaisun jälkeen lausuntojen todenperäisyys näytetään erikseen. Vanhoissa tallennuksissa käytetään niiden alkuperäistä sääntöä.

Vaikeus tarkistetaan rakenteellisesti: helpon pitää ratketa enintään kahdella etenevän rajoitepäättelyn kierroksella, tavallisen ilman arvaamista ja vähintään kahdella ominaisuus- tai kuvaustulkinnalla. Vaikea edellyttää valehtelijahypoteesien vertailua. Nämä ovat generaattorin tarkistuksia, eivät ihmispelaajien mitattuja vaikeusarvosanoja.

Vihjeiden sanamuodot vaihtelevat: esine esimerkiksi löytyi, havaittiin tai oli kätkettynä, ja henkilö nähtiin tai vietti tapahtumahetken paikassa. Muotoilu valitaan deterministisesti tapaustunnuksen ja vihjeen perusteella, joten sama vihje ei vaihdu näkymää tai sivua päivitettäessä. Muotoilu ei muuta vihjeen loogista ehtoa. Paikkojen löytömuodot ja monikolliset esineet, kuten juhlasakset, taivutetaan erikseen. `node test/wording.test.cjs` tarkistaa vaihtelun ja muotojen pysyvyyden kaikissa kuudessa teemassa.

`solo-engine.js` tuottaa varmat todisteet ja tarkistaa yksikäsitteisyyden. `solutions(clues)` laskee pelkkään todistusaineistoon sopivat jakaumat; `caseSolutions(state)` huomioi myös nimettyjen epäiltyjen lausunnot ja syyllisen. Turhat varmat vihjeet poistetaan. Sanamuodot ja lausunnot ovat samalla siemenellä pysyviä. Tapauksia voi arpoa uudelleen; tapaustunnus ei lupaa täysin uutta ratkaisua.

Ruudukko ja vapaat muistiinpanot tallentuvat automaattisesti. Vihjeitä voi merkitä käsitellyiksi tarkistuslistassa. Lisävihje paljastaa yhden varman ruutumerkinnän, korjaa ensin mahdollisen ristiriitaisen muistiinpanon ja kirjautuu vihjelaskuriin. Syytöksessä ei tarvitse nimetä kansiota. Väärä syytös sallii uuden yrityksen, ja ratkaisu voidaan myös paljastaa erillisellä vahvistuksella. Ruudukon ei tarvitse olla täytetty, jos osaat ratkaista murhan.

Tallennusavain on `murha-solo-v1`. Moninpelin `murha-save-v1` säilyy erillisenä. Yksinpelin toiminta ja iPad-näkymät on testattu Chromiumilla ja WebKitillä. Generaattorin testi tarkistaa 600 tapausta myös erillisellä ratkaisujen laskennalla.

Yksinpelin iPad-vaakanäkymässä kolme päättelyruudukkoa muodostavat L:n: kaksi ylhäällä ja kolmas vasemmalla alhaalla. Yläruudukoissa epäiltyjen rivit ovat kohdakkain, ja vasemman reunan ruudukoissa aseiden sarakkeet ovat kohdakkain. Esityssuunnan vaihto ei muuta tallennettuja merkintöjä. Oikeassa alakulmassa on erikseen vieritettävä vihje- ja ominaisuuspaneeli. Kosketusruudut ovat vähintään 44 × 44 pikseliä. Pystynäkymässä ruudukoita vaihdetaan välilehdillä. `node test/landscape.test.cjs` tarkistaa kaikki kuusi tapausta, suojareunukset, nimilaput ja kosketustoiminnot neljässä vaakanäyttökoossa Chromiumilla ja WebKitillä.

Yksinpelin testit:

```powershell
node test/solo.test.cjs
node test/solo-browser.test.cjs
```

## GitHub Pages

Peli julkaistaan automaattisesti `main`-haaran muutoksista GitHub Actionsilla. Työnkulku suorittaa sääntö- ja generaattoritestit, valmistelee staattisen sivuston komennolla `node build.cjs` ja julkaisee `_site`-hakemiston. Sivusto toimii `/murha/`-alihakemistossa, ja kaikki resurssipolut ovat suhteellisia. HTTPS-julkaisu mahdollistaa PWA-asennuksen myös iPadissa.

Julkaisuhakemistoon kopioidaan vain eksplisiittisesti luetellut pelitiedostot ja kuvakkeet. Paikalliset palvelinlokit, käynnistimet ja testikuvat eivät sisälly verkkosivustoon. Pelaajien tallennukset säilyvät selaimessa; niitä ei lähetetä GitHubiin. Paikallisen osoitteen tallennukset eivät siirry automaattisesti GitHub Pagesin osoitteeseen.

### Paikallinen käynnistys

Windowsissa kaksoisnapsauta **Kaynnista.cmd**. Se käynnistää palvelimen piilossa, avaa selaimen ja näyttää kotiverkon osoitteet. Uusi käynnistys käyttää saman kansion jo käynnissä olevaa palvelinta. **Lopeta.cmd** pysäyttää sen.

Puhelimessa tai tabletissa avaa käynnistimen näyttämä `http://TIETOKONEEN-IP:8879` samassa kotiverkossa. Jos Windows pyytää palomuurilupaa, salli Node.js yksityisissä verkoissa. Palvelin kuuntelee IPv4-osoitteissa kaikilla verkkoliitännöillä. Älä tee reitittimeen porttiohjausta. Laitteiden pelit ovat erillisiä: tämä ei synkronoi moninpeliä verkon yli.

Kotiverkon tavallinen HTTP-osoite mahdollistaa selaimessa pelaamisen. PWA-asennus ja service workerin offline-tuki vaativat HTTPS-yhteyden tai samalla laitteella käytettävän localhost-osoitteen.

Asenna Node.js ja suorita tässä kansiossa:

```powershell
npm start
```

Avaa http://localhost:8879. Porttia voi vaihtaa `PORT`-ympäristömuuttujalla. Älä avaa index.html-tiedostoa suoraan: service worker tarvitsee HTTP(S)-osoitteen.

## Pelaaminen

1. Valitse 2–4 pelaajaa ja nimet.
2. Kukin pelaaja katsoo omalla vuorollaan kaksi eri todistetta yhdestä kansiosta, ei tuomiota.
3. Jaa yhteiseen ruudukkoon varma × tai ✓. Sovellus tarkistaa tiedon pelaajan nähtyjen todisteiden ja julkisen ruudukon perusteella.
4. × antaa paljastuskortin, ✓ kaksi eri tyyppistä todistekorttia eri kansioista. Jaon jälkeen voit itse merkitä julkisesta taulusta seuraavia jatkopäätelmiä. Jos merkitset ✓-yhteyden, palkkio muuttuu kahden vapaan todisteen katsomiseksi. Lopeta päättelyvaihe siirtymällä todisteisiin. Huomaamatta jääneet päätelmät jäävät seuraavan pelaajan jaettaviksi.
5. Omat todisteet ja muistikirja näkyvät vain vuorossa olevalle. Näyttö peitetään vuoron lopussa, sivua ladattaessa sekä sovelluksesta poistuttaessa.
6. Syytöksessä valitaan kansio, epäilty, ase ja paikka. Kaikkien pitää täsmätä ja kansiossa olla syyllisyystuomio. Väärä syytös pudottaa pelaajan. Kaikkien erehtyessä kukaan ei voita.

## Oletukset ja sovitus

Epävirallinen prototyyppi Murdle / Murha! -päättelypelin pohjalta. Omat suomalaiset nimet ja SVG-kuvitukset. Ei alkuperäistä kuvitusta, logoa tai korttitekstejä.

Paljastuspakka on keskustelussa hyväksytty työhypoteesi: 6 samanlaista jokeria, 2 epäilty–ase-paria, 2 epäilty–paikka-paria ja 2 ase–paikka-paria. Jokerilla katsotaan yksi vapaavalintainen todiste (myös tuomio). Parikortilla katsotaan määrätyt tyypit kahdesta eri kansiosta. Koko pakan jakaumaa ei ole suoraan varmennettu suomipakasta. Tyhjä nostopakka täytetään sekoittamalla poistopakka uudelleen.

Julkiset päätelmät merkitään itse. Moottori tarkistaa jatkopäätelmät vain julkisen taulun perusteella; salaisia todisteita ei saa käyttää niissä. Ensimmäinen jako saa perustua omiin todisteisiin tai pelkästä taulusta tehtyyn päätelmään. Tarkistus ei täytä ruutuja eikä näytä oikeaa merkkiä etukäteen. Muistikirjan päättelyapu on oletuksena pois; sen voi sallia koko ryhmälle uuden pelin asetuksissa. Vanhoissa tallennuksissa apu on pois ja jo automaattisesti täytetyt ruudut säilyvät. Aloita uusi peli, jos haluat kaikki uudet säännöt alusta asti.

Alussa saman kansion saa valita useampi pelaaja. Kun uutta jaettavaa ei ole, pelaaja voi valita kansion ja korttityypin (myös tuomion) julkiseen paljastukseen. Tämä vapaa valinta, loppuneen pakan sekoittaminen ja kaikkien pudottua päättäminen ilman voittajaa ovat dokumentoituja sovituksia sääntöjen avoimiin kohtiin.

Säännön lähde: https://dam.elcorteingles.es/producto/www-001044850101435-d0.pdf

## PWA ja tallennus

Sovellus tallentaa pelin `localStorage`-avaimeen `murha-save-v1`. Manifesti, PNG-kuvakkeet ja service worker mahdollistavat asentamisen sekä offline-pelin ensimmäisen onnistuneen latauksen jälkeen. Asennus edellyttää HTTPS-osoitetta tai localhostia. Safarissa asennus tapahtuu Jaa → Lisää Koti-valikkoon. Staattiset tiedostot voi julkaista myös alihakemistossa.

Kaikki pelaajien salaisuudet ovat saman selaimen muistissa ja tallennustilassa. Peitenäkymä suojaa tahattomalta näkemiseltä, ei selaimen kehittäjätyökaluja käyttävältä pelaajalta. Verkkomoninpeliä tai tietokonevastustajaa ei ole.

## Varmistus

```powershell
npm test
npm run test:browser
```

Selainvarmistus käyttää Playwrightia polusta `C:\Users\jouko\Documents\codex-tools\node_modules`. Testi käynnistää oman paikallisen palvelimen porttiin 8880 ja sulkee sen lopuksi. Kuvakaappaukset ovat `test/screenshots`-kansiossa.

## Tiedostot

- `engine.js`: selain- ja Node-yhteensopiva sääntömoottori, looginen tarkistus.
- `app.js`, `style.css`, `index.html`: käyttöliittymä.
- `manifest.webmanifest`, `sw.js`, `icons/`: asennettavuus ja offline-välimuisti.
- `server.js`: pieni paikallinen esikatselupalvelin.
