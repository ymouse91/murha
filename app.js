/* Murha! — all game data stays on this device. */
'use strict';
let M = window.Murha;
const S = window.MurhaSolo, KEY = 'murha-save-v1', SOLO_KEY = 'murha-solo-v1';
let selectedTheme = 'sumulahti';
let solo = null, soloActive = false, showMenu = false, setupMode = 'multi';
try { solo = JSON.parse(localStorage.getItem(SOLO_KEY)); if (solo?.mode !== 'solo' || solo.version !== 1) solo = null; const mode = localStorage.getItem('murha-active-mode'); soloActive = mode === 'solo' && !!solo; showMenu = mode === 'menu'; } catch {} 
let state = null, unlocked = false, view = 'board', gridTab = 0, modal = null, selectedCell = null;
let initialFolder = 0, initialTypes = [], peekSelection = [], revealSelection = { folder: 0, type: 'suspect' }, installPrompt = null;
let storageOK = true;
let interactionBlockedUntil = 0;
let pressedControl = null;
let keyboardControl = null;
try { const data = JSON.parse(localStorage.getItem(KEY)); if (data && data.version === 1 && data.players?.length >= 2 && data.folders?.length === 4) { state = M.migrate(data); localStorage.setItem(KEY, JSON.stringify(state)); } } catch { storageOK = false; }
const app = document.getElementById('app');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function icon(name, cls = '') {
  const paths = {
    door: '<path d="M4 22V2h15v20M7 22V5h9v17M12 13h1"/>',
    bucket: '<path d="m4 8 2 14h12l2-14H4ZM6 8a6 6 0 0 1 12 0"/>',
    wrench: '<path d="m3 21 11-11M14 3a5 5 0 0 0 7 7l-4-1-2-2z"/><circle cx="4" cy="20" r="1"/>',
    trophy: '<path d="M7 3h10v5q0 6-5 6T7 8V3Zm0 2H3v3q0 4 5 4m9-7h4v3q0 4-5 4m-4 2v6m-5 1h10"/>',
    shed: '<path d="M2 9 12 2l10 7M4 8v14h16V8M8 22V12h8v10m-4-10v10"/>',
    anchor: '<circle cx="12" cy="4" r="2"/><path d="M12 6v16M7 9h10M3 14v4q9 8 18 0v-4m-18 0 4 2m14-2-4 2"/>',
    vase: '<path d="M8 2h8l-1 5q-1 2 2 5c5 7 0 10-5 10S2 19 7 12q3-3 2-5L8 2Zm1 5h6"/>',
    weight: '<path d="m5 9-3 13h20L19 9H5Z"/><circle cx="12" cy="5" r="3"/>',
    pot: '<path d="M6 9h10l2 13H4L6 9Zm10 2h5v5h-4M7 9V6h8v3M4 12 1 8m5 10h10"/>',
    scissors: '<circle cx="6" cy="18" r="3"/><circle cx="18" cy="18" r="3"/><path d="M8 16 19 2M16 16 5 2"/>',
    ski: '<path d="m8 2-4 17q-1 4 4 3l7-1M16 2l-4 17q-1 4 4 3l5-1M6 11h3m5 0h3"/>',
    iron: '<path d="M3 21h19l-2-9H8l-5 9Zm6-9V7h8l3 5M5 18h16"/>',
    pipe: '<path d="M3 2h6v9q0 4 4 4h9v6h-9Q3 21 3 11V2ZM2 2h8m12 12v8"/>',
    antler: '<path d="M12 22V12M12 15 5 9 2 2m3 7 3-4m-3 5-4-1M12 15l7-6 3-7m-3 7-3-4m3 5 4-1"/>',
    mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M6 9v2a6 6 0 0 0 12 0V9m-6 8v5m-5 0h10"/>',
    shoe: '<path d="M3 3h6v8l11 6q3 1 2 5H2V10l1-7Zm6 8-3 4m6-2-3 4m6-2-3 4"/>',
    ticket: '<path d="M2 5h20v5a2 2 0 0 0 0 4v5H2v-5a2 2 0 0 0 0-4V5Zm14 0v3m0 3v2m0 3v3"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    hat: '<path d="M3 17h18M6 17l2-10h8l2 10M7 12h10"/>',
    glasses: '<circle cx="6.5" cy="13" r="4"/><circle cx="17.5" cy="13" r="4"/><path d="M10.5 12h3M3 10l1-5m17 5-1-5"/>',
    tools: '<path d="m4 20 12-12M14 3a5 5 0 0 0 7 7l-4-1-2-2zM4 4l16 16M3 3l5 2-3 3z"/>',
    pearl: '<path d="M5 5c-4 14 18 19 14 0"/><circle cx="6" cy="13" r="1"/><circle cx="9" cy="16" r="1"/><circle cx="13" cy="17" r="1"/><circle cx="17" cy="15" r="1"/>',
    knife: '<path d="m5 21 5-7m0 0 2 2L22 2c-7 1-10 5-12 12Z"/>',
    pan: '<circle cx="14" cy="10" r="7"/><path d="m9 15-6 7m9-17c-2 0-3 1-4 3"/>',
    axe: '<path d="m5 22 12-18m-6 1 9-3 3 8-9 1z"/>',
    rifle: '<path d="m2 20 5-6 3 1L21 3m-8 9 2 2m-5 1 3 2 3-4M3 19l3 2 4-6"/>',
    sauna: '<path d="M3 21V10h18v11M1 10l11-6 11 6M7 21v-7h5v7m4-8h2m-2 3h2M16 3V1m3 3V2"/>',
    house: '<path d="M3 21V9l9-7 9 7v12H3Zm6 0v-7h6v7M7 9h1m8 0h1M1 21h22"/>',
    pier: '<path d="M3 5h18M3 9h18M3 13h18M6 3v15m12-15v15M1 21q3-3 6 0t6 0 6 0 4 0"/>',
    music: '<path d="M5 21V9h14v12M2 9l10-6 10 6M10 17v-6l5-1v6"/><circle cx="8.5" cy="18" r="1.5"/><circle cx="13.5" cy="17" r="1.5"/>',
    folder: '<path d="M2 6h8l2 3h10v12H2zM2 6V3h8l2 3h8v3"/>',
    book: '<path d="M3 3h7q2 0 2 2 0-2 2-2h7v17h-7q-2 0-2 2 0-2-2-2H3zM12 5v17"/>',
    lock: '<rect x="5" y="10" width="14" height="12" rx="2"/><path d="M8 10V6a4 4 0 0 1 8 0v4m-4 5v3"/>',
    shield: '<path d="m12 2 8 4v6q0 7-8 10-8-3-8-10V6zM8 12l3 3 5-6"/>',
    moon: '<path d="M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z"/>',
    help: '<circle cx="12" cy="12" r="10"/><path d="M9 8a3 3 0 1 1 4 3c-1 0-1 1-1 3m0 3h.01"/>',
    download: '<path d="M12 2v13m-5-5 5 5 5-5M4 16v6h16v-6"/>',
    check: '<path d="m5 12 4 4L20 5"/>',
    close: '<path d="m6 6 12 12M6 18 18 6"/>'
  };
  return `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.eye}</svg>`;
}
function save() { try { localStorage.setItem(soloActive ? SOLO_KEY : KEY, JSON.stringify(soloActive ? solo : state)); } catch { storageOK = false; toast('Tallennus ei onnistu. Pidä peli avoinna.'); } }
function toast(text) { const el = document.getElementById('toast'); el.textContent = text; el.classList.add('show'); clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove('show'), 4000); }
function act(fn) { try { fn(); save(); render(); } catch (e) { toast(e.message); } }
function topbar() {
  return `<header class="topbar"><a class="brand" href="./" aria-label="Murha etusivu">${icon('eye')}<span>MURHA<span class="brand-bang">!</span></span></a><span class="top-subtitle">${esc(M.theme.label.toUpperCase())}</span><div class="top-actions">${installPrompt ? `<button class="icon-button" data-action="install" aria-label="Asenna peli">${icon('download')}</button>` : ''}<button class="icon-button" data-action="help" aria-label="Peliohjeet">${icon('help')}</button>${state || soloActive ? `<button class="icon-button" data-action="menu" aria-label="Valitse pelitila">${icon('book')}</button><button class="icon-button" data-action="restart" aria-label="Aloita uusi peli">${icon('folder')}</button>` : ''}</div></header>`;
}
function caseLandscape(id) {
  const trees = '<path fill="#303d36" d="M0 148 35 73 70 148 96 39 143 148 172 82 210 148 245 57 290 148 325 92 363 148 406 49 453 148 490 76 536 148 580 43 630 148 665 84 700 148V180H0Z"/>';
  const water = '<path fill="#277d80" d="M0 151Q170 130 350 151T700 148v32H0Z"/><path d="M52 165h94m40-9h72m242 12h114" stroke="#72b7ae" opacity=".45"/>';
  const windows = (x,y,cols,rows,dx=30,dy=26) => Array.from({length:cols*rows},(_,i)=>'<rect x="'+(x+i%cols*dx)+'" y="'+(y+Math.floor(i/cols)*dy)+'" width="10" height="14" fill="'+(i%3===0?'#e7c56e':'#58736a')+'"/>').join('');
  const scenes = {
    sumulahti: trees + water + '<path fill="#c7b98d" d="M384 146V91h157v55ZM373 91l89-42 90 42Z"/><path fill="#162c2b" d="M451 146v-29h23v29"/>' + windows(402,101,5,1,27) + '<path d="M575 151h104m-92 0v22m69-22v22" stroke="#c7b98d" stroke-width="5"/><path fill="#b39e6c" d="M99 151v-27h49v27m-58-27 33-24 34 24"/>',
    taloyhtio: '<path fill="#283b36" d="M0 151V84h85V56h100v95h47V25h145v126h35V68h110v83h34V44h144v136H0Z"/><path fill="#b3a57d" d="M228 151V35h153v116Z"/>' + windows(246,51,4,3) + '<path fill="#d5ba77" d="M412 153v-31h88v31m-99-31 55-29 55 29"/><path fill="#152b29" d="M439 153v-24h34v24"/><g fill="none" stroke="#62aba5" stroke-width="3"><circle cx="117" cy="148" r="17"/><circle cx="168" cy="148" r="17"/><path d="m117 148 18-27 17 27h-35l25-16h18m-10-12h14m-29 1-4-10h-10"/></g><path stroke="#497e75" d="M0 174h700"/>',
    juhannus: trees + water + '<path fill="#c6b383" d="M442 148v-35h67v35m-77-35 44-32 44 32"/><path fill="#183a32" d="M454 130h15v18m18-27h12v10"/><path d="M510 153h129m-106 0v18m88-18v18" stroke="#bca77d" stroke-width="5"/><path d="m197 151 44-18m-39 0 42 21" stroke="#93744a" stroke-width="7"/><path fill="#dc7c39" d="M207 144q-29-24 9-58-5 25 12 22 17-28 15-38 39 59-5 77Z"/><path fill="#edcb70" d="M216 145q-18-15 9-39-5 17 7 15 13 14-1 24Z"/><path d="M236 57q-15-14 3-32" fill="none" stroke="#63786a" stroke-width="5"/>',
    kunta: '<path fill="#2a403b" d="M0 156h700v24H0Z"/><path fill="#baaf88" d="M174 151V79h353v72ZM155 79l195-56 196 56Z"/><path fill="#263a35" d="M189 86h323v9H189Z"/>' + [207,278,401,472].map(x=>'<path fill="#e2d0a1" d="M'+x+' 98h15v53h-15Z"/>').join('') + '<path fill="#287c7e" d="M324 151v-48h49v48Z"/><path d="M159 156h383m-395 9h408" stroke="#c7b68a" stroke-width="5"/><path d="M583 150V29" stroke="#9b9f82" stroke-width="3"/><path fill="#d7d6b7" d="M585 31h58v34h-58Z"/><path stroke="#377c83" stroke-width="8" d="M604 31v34m-19-19h58"/><path d="M73 151v-25h42v25m-46-25h50" fill="none" stroke="#a58e63" stroke-width="4"/>',
    korpivaara: '<path fill="#2a423e" d="M0 154 164 30l124 124L421 12l185 142 94-66v92H0Z"/><path fill="#a6bdb0" d="m130 56 34-26 32 32-26-8-12 13-9-17Zm254-4 37-40 48 44-34-10-12 18-14-23Z"/><path fill="#d8d6b4" d="M0 163q140-31 315 0t385-9v26H0Z"/><path d="m84 63 524 28M174 73v84m345-77v76" stroke="#81978a" stroke-width="3"/><g fill="#d6b35c" stroke="#253e38" stroke-width="3"><path d="M289 85v-17m-15 18h32v24h-32Z"/><path d="M434 99V82m-15 18h32v24h-32Z"/></g><path fill="#b7a16d" d="M529 165v-30h87v30m-99-30 55-34 56 34"/><path fill="#2d6865" d="M545 143h14v14m14-14h14v14m14-14h9v22"/>',
    koivulava: trees + '<path fill="#267b7b" d="M0 157q170-23 350 0t350-1v24H0Z"/><path fill="#c6af7c" d="M220 151V83h268v68ZM202 83l152-57 153 57Z"/><path fill="#1c3430" d="M249 98h210v53H249Z"/><path d="M255 98v53m198-53v53" stroke="#b84b41" stroke-width="14"/><path d="M108 49q247 80 488 0" fill="none" stroke="#788870"/>' + [140,199,258,317,376,435,494,553].map((x,i)=>'<circle cx="'+x+'" cy="'+(58+Math.sin((x-108)/488*Math.PI)*29)+'" r="4" fill="'+(i%2?'#e7c66d':'#55b6ae')+'"/>').join('') + '<path fill="#b79865" d="M551 157v-31h74v31m-81-31 44-20 44 20"/><path fill="#9c4137" d="M545 123h86v8h-86Z"/><g fill="none" stroke="#e7c66d" stroke-width="3"><path d="M340 132V97l21-4v34m-21-23 21-4"/><ellipse cx="334" cy="133" rx="6" ry="4"/><ellipse cx="355" cy="128" rx="6" ry="4"/></g>'
  };
  return '<div class="landscape case-landscape" data-case-scene="'+esc(id)+'" aria-hidden="true"><svg viewBox="0 0 700 180" xmlns="http://www.w3.org/2000/svg"><circle cx="625" cy="31" r="15" fill="#e5c779" opacity=".75"/>'+ (scenes[id] || scenes.sumulahti) + '</svg><div class="mist mist-one"></div><div class="mist mist-two"></div></div>';
}

function setup() {
  return `${topbar()}<main class="intro"><section class="intro-story"><div class="eyebrow"><span class="line"></span> KUUSI TAPAUSTA / SATOJA SALAISUUKSIA</div><h1>Kaikki tietävät<br>jotakin.<br><em>Yksi tietää liikaa.</em></h1><p class="lead">${esc(M.getTheme(selectedTheme).summary)}</p><div class="intro-facts"><span>${icon('eye')} 1–4 etsivää</span><span>${icon('moon')} 20–30 min</span><span>${icon('lock')} Yksi laite</span></div>${caseLandscape(selectedTheme)}</section><section class="setup-panel"><div class="case-label">LUOTTAMUKSELLINEN</div><h2>Valitse oma tutkintasi.</h2><p>Ratkaise mysteeri yksin vihjeistä tai kilpaile ystävien kanssa samalla laitteella.</p>${setupForm()}<p class="small setup-note">Peli tallentuu automaattisesti tälle laitteelle.<br>Ei kirjautumista. Toimii myös ilman verkkoa ensilatauksen jälkeen.</p>${!storageOK ? '<p class="warning">Selaimen tallennustila ei ole käytettävissä.</p>' : ''}</section></main><footer class="intro-footer"><span>Neljä epäiltyä. Neljä asetta. Neljä tapahtumapaikkaa.</span><button class="text-button" data-action="help">Näin peli toimii</button></footer>`;
}

function gridLabel(x) { return (x.lines || [x.short]).map(line => '<span class="grid-name-line">' + esc(line) + '</span>').join(''); }
function themeSelector() { return '<label class="select-label">Tapaus<select name="theme" id="theme-choice">' + M.THEMES.map(t => '<option value="' + t.id + '" ' + (selectedTheme === t.id ? 'selected' : '') + '>' + esc(t.title) + '</option>').join('') + '</select></label><p class="theme-teaser">' + esc(M.getTheme(selectedTheme).summary) + '</p>'; }
function themeReference() { return '<details class="solo-reference multiplayer-reference"><summary>Epäillyt, aseet ja paikat</summary><div class="solo-reference-columns">' + ['suspect','weapon','place'].map(t => '<section><h3>' + ({suspect:'Epäillyt',weapon:'Aseet',place:'Paikat'}[t]) + '</h3>' + M.ITEMS[t].map(x => '<p>' + icon(x.icon) + '<span>' + esc(x.name) + (x.title || x.description ? '<small>' + (x.title ? esc(x.title) + ' — ' : '') + esc(x.description || '') + '</small>' : '') + (M.traitDetails(x).length ? '<small class="item-traits">' + M.traitDetails(x).map(v => '<span>' + esc(v) + '</span>').join('') + '</small>' : '') + '</span></p>').join('') + '</section>').join('') + '</div></details>'; }
function setupForm() {
  const chooser = '<div class="mode-choices" role="group" aria-label="Pelitila"><button type="button" class="' + (setupMode === 'solo' ? 'selected' : '') + '" data-action="setup-mode" data-value="solo">' + icon('book') + '<strong>Yksinpeli</strong><span>Ratkaise vihjeistä</span></button><button type="button" class="' + (setupMode === 'multi' ? 'selected' : '') + '" data-action="setup-mode" data-value="multi">' + icon('eye') + '<strong>Moninpeli</strong><span>2–4 etsivän kilpailu</span></button></div>';
  if (setupMode === 'solo') return chooser + (solo ? '<button class="outline wide" data-action="solo-resume">Jatka yksinpeliä</button>' : '') + '<form id="solo-setup-form">' + themeSelector() + '<label class="select-label">Vaikeustaso<select name="level"><option value="easy">Helppo — suorat vihjeet</option><option value="normal" selected>Tavallinen — epäsuoria yhteyksiä</option><option value="hard">Vaikea — kuka valehtelee?</option></select></label><p class="small">Helpon ja tavallisen tason vihjeet ovat tosia. Vaikealla tasolla murhaaja valehtelee omassa lausunnossaan. Jokaisessa tapauksessa on yksi ratkaisu. Voit pitää muistiinpanoja ja pyytää lisävihjeitä.</p><button class="primary wide start-button" type="submit">' + icon('folder') + ' Uusi yksinpelitapaus</button></form>';
  return chooser + (state ? '<button class="outline wide" data-action="multi-resume">Jatka moninpeliä</button>' : '') + `<form id="setup-form">${themeSelector()}<fieldset><legend>Etsivien määrä</legend><div class="count-options">${[2, 3, 4].map(n => `<label><input type="radio" name="count" value="${n}" ${n === 2 ? 'checked' : ''}><span>${n}</span></label>`).join('')}</div></fieldset><div id="name-fields">${nameFields(2)}</div><label class="aid-option"><input type="checkbox" name="aids"> Salli muistikirjan päättelyapu (helpotettu peli)</label><button class="primary wide start-button" type="submit">${icon('folder')} Avaa tutkinta</button></form>`;
}
function startSolo(level, themeId = selectedTheme) { solo = S.create({ level, themeId }); soloActive = true; showMenu = false; modal = null; localStorage.setItem('murha-active-mode', 'solo'); window.scrollTo(0, 0); }

function nameFields(count, values = []) { return Array.from({ length: count }, (_, i) => `<label class="name-field"><span><b class="player-number c${i}">${i + 1}</b> Etsivän nimi</span><input name="player${i}" maxlength="24" autocomplete="off" placeholder="Etsivä ${i + 1}" value="${esc(values[i] || '')}" aria-label="Etsivän ${i + 1} nimi"></label>`).join(''); }
function gate() {
  const p = state.players[state.turn];
  return `${topbar()}<main class="handoff"><div class="seal">${icon('lock')}</div><div class="eyebrow">VAIN SEURAAVALLE ETSIVÄLLE</div><h1>Sinun vuorosi,<br><em>${esc(p.name)}.</em></h1><p>${state.phase.startsWith('initial') ? 'Tutkinta alkaa omista johtolangoistasi.' : `Kierros ${state.round}. Totuus odottaa seuraavaa siirtoasi.`}<br>Anna laite oikealle pelaajalle ennen avaamista.</p><button class="primary" data-action="unlock">${icon('eye')} Olen ${esc(p.name)}</button><div class="handoff-players">${state.players.map((x, i) => `<span class="${i === state.turn ? 'active' : ''} ${x.eliminated ? 'eliminated' : ''}"><i class="player-dot c${i}"></i>${esc(x.name)}</span>`).join('')}</div><p class="small">Älä avaa toisen etsivän salaisia tietoja.</p></main>`;
}
function initialScreen() {
  const done = state.phase === 'initial-done', taken = M.initialFolders(state);
  if (!done && taken.includes(initialFolder)) initialFolder = [0, 1, 2, 3].find(i => !taken.includes(i));
  return `${topbar()}<main class="initial-screen"><div class="section-heading"><div><div class="eyebrow">${esc(state.players[state.turn].name)} / ENSIMMÄISET JOHTOLANGAT</div><h1>Jostakin on aloitettava.</h1><p>Valitse vapaa kansio ja kaksi eri todistetta. Jokainen etsivä aloittaa eri kansiosta. Tuomiota et saa vielä nähdä.</p></div><span class="stamp">SALAINEN</span></div>${done ? `<div class="notice success">${icon('check')} Ensimmäiset todisteesi ovat tallessa. Paina mieleesi, mitkä asiat kuuluvat yhteen.</div>${evidenceFolders(true)}<div class="bottom-action"><button class="primary" data-action="end">${icon('lock')} Peitä tiedot ja jatka</button></div>` : `<div class="folder-choices">${[0, 1, 2, 3].map(i => `<button class="folder-choice ${initialFolder === i ? 'selected' : ''}" data-action="initial-folder" data-value="${i}" ${taken.includes(i) ? 'disabled aria-label="Kansio ' + (i + 1) + ' — varattu"' : ''}>${icon('folder')}<span>${taken.includes(i) ? 'VARATTU' : 'TODISTEKANSIO'}</span><b>${String(i + 1).padStart(2, '0')}</b></button>`).join('')}</div><h2 class="choose-heading">Mitä tutkit kansiosta ${initialFolder + 1}?</h2><div class="type-choices">${M.TYPES.slice(0, 3).map(t => `<button class="type-choice ${initialTypes.includes(t) ? 'selected' : ''}" data-action="initial-type" data-type="${t}">${icon({ suspect: 'hat', weapon: 'knife', place: 'house' }[t])}<span>${M.LABELS[t]}</span><b>${initialTypes.includes(t) ? '✓' : '+'}</b></button>`).join('')}</div><div class="bottom-action"><span class="muted">${initialTypes.length}/2 todistetta valittu</span><button class="primary" data-action="initial-reveal" ${initialTypes.length !== 2 ? 'disabled' : ''}>${icon('eye')} Katso todisteet</button></div>`}</main>`;
}
function evidenceFolders(onlyKnown = false) {
  const p = state.players[state.turn];
  return `<div class="evidence-folders">${p.seen.map((f, i) => `<section class="evidence-folder"><div class="folder-title">${icon('folder')} KANSIO <b>${String(i + 1).padStart(2, '0')}</b></div>${M.TYPES.map(t => `<div class="evidence-row ${f[t] === undefined ? 'unknown' : ''}"><span class="type-tag ${t}">${M.LABELS[t]}</span>${f[t] === undefined ? `<span>${icon('lock')} Ei vielä tutkittu</span>` : `<strong>${esc(M.ITEMS[t][f[t]].name)}</strong>`}</div>`).join('')}</section>`).join('')}</div>${onlyKnown ? '<p class="small">Saman kansion epäilty, ase ja paikka liittyvät aina toisiinsa.</p>' : ''}`;
}
function grid(g, personal = false) {
  const [a, b] = M.PAIRS[g], data = personal ? state.players[state.turn].notes[g] : state.board[g];
  const title = `${M.LABELS[a]} & ${M.LABELS[b].toLowerCase()}`;
  return `<section class="grid-panel ${g !== gridTab ? 'mobile-hidden' : ''}" data-grid-panel="${g}"><div class="grid-panel-heading"><h3>${title}</h3><span>${personal ? 'OMA MUISTIKIRJA' : 'YHTEINEN TIETO'}</span></div><div class="deduction-grid"><div class="grid-corner">${icon({ suspect: 'hat', weapon: 'knife', place: 'house' }[a])}<span>${M.LABELS[a]} / ${M.LABELS[b]}</span></div>${M.ITEMS[b].map(x => `<div class="column-label" title="${esc(x.name)}">${icon(x.icon)}<span>${gridLabel(x)}</span></div>`).join('')}${M.ITEMS[a].map((x, r) => `<div class="row-label" title="${esc(x.name)}">${icon(x.icon)}<span>${gridLabel(x)}</span></div>${M.ITEMS[b].map((y, c) => {
    const i = r * 4 + c, v = data[i], pub = state.board[g][i], locked = personal && pub !== null;
    return `<button class="grid-cell ${v === true ? 'yes' : v === false ? 'no' : ''} ${locked ? 'public-note' : ''}" data-action="${personal ? 'note' : 'cell'}" data-grid="${g}" data-cell="${i}" aria-label="${esc(x.name)} ja ${esc(y.name)}: ${v === true ? 'liittyvät yhteen' : v === false ? 'eivät liity yhteen' : 'ei merkintää'}" ${(!personal && (v !== null || !['turn', 'deduct'].includes(state.phase))) || locked ? 'disabled' : ''}>${v === true ? '✓' : v === false ? '×' : '<span class="cell-dot"></span>'}</button>`;
  }).join('')}`).join('')}</div></section>`;
}
function tabs() { return `<div class="grid-tabs">${M.PAIRS.map(([a, b], i) => `<button class="${gridTab === i ? 'active' : ''}" data-action="grid-tab" data-value="${i}">${M.LABELS[a]} + ${M.LABELS[b].toLowerCase()}</button>`).join('')}</div>`; }
function statusPanel() {
  const phase = state.phase;
  if (phase === 'done') return `<div class="turn-card done-card">${icon('check')}<div><h3>Vuorosi on valmis.</h3><p>Tarkista muistiinpanosi ja peitä tiedot ennen laitteen luovutusta.</p></div><button class="primary" data-action="end">${icon('lock')} Lopeta vuoro</button></div>`;
  if (phase === 'peek') return peekPanel();
  if (phase === 'deduct') return '<div class="turn-card"><div><h3>Löydätkö taulusta lisää?</h3><p>Voit lisätä tyhjiin ruutuihin päätelmiä, jotka seuraavat vain yhteisestä taulusta. Päätelmät eivät täyty itsestään. Jos lisäät ✓-merkin, palkkiosi on kaksi vapaasti valittavaa todistetta.</p></div><button class="primary" data-action="finish-deductions">Siirry todisteiden katsomiseen</button></div>';
  return `<div class="turn-card"><div class="turn-card-icon">${icon('eye')}</div><div><h3>Jaa johtolanka. Löydä seuraava.</h3><p>Valitse yhteisestä ruudukosta tyhjä ruutu. Jaa varma <b class="inline-no">×</b> tai <b class="inline-yes">✓</b>, niin saat tutkia uusia todisteita.</p></div><button class="outline accuse" data-action="accuse">Esitä syytös</button></div>`;
}
function peekPanel() {
  const p = state.pending, count = p.kind === 'wild' ? 1 : 2;
  const instruction = p.kind === 'wild' ? 'Katso yksi haluamasi todiste mistä tahansa kansiosta. Myös tuomio on sallittu.' : p.kind === 'pair' ? `Katso ${p.types.map(t => M.LABELS[t].toLowerCase()).join(' ja ')} kahdesta eri kansiosta.` : 'Katso kaksi erityyppistä todistetta kahdesta eri kansiosta. Myös tuomio on sallittu.';
  return `<section class="peek-panel"><div class="peek-heading"><div class="discovery-symbol ${p.kind === 'wild' ? 'wild' : ''}">${p.kind === 'wild' ? 'JOKERI' : icon('eye')}</div><div><div class="eyebrow">${p.kind === 'free' ? 'TUTKINTAPALKKIO' : 'PALJASTUSKORTTI'}</div><h2>${esc(p.name)}</h2><p>${instruction}</p></div></div><div class="peek-folders">${[0, 1, 2, 3].map(f => `<div class="peek-folder"><h3>${icon('folder')} Kansio ${f + 1}</h3>${M.TYPES.map(t => {
    const sel = peekSelection.some(x => x.folder === f && x.type === t), known = state.players[state.turn].seen[f][t] !== undefined;
    const allowed = p.kind !== 'pair' || p.types.includes(t);
    return `<button class="peek-choice ${sel ? 'selected' : ''}" data-action="peek-select" data-folder="${f}" data-type="${t}" ${!allowed ? 'disabled' : ''}><span>${M.LABELS[t]}</span><span>${sel ? '✓' : known ? 'Nähty' : icon('lock')}</span></button>`;
  }).join('')}</div>`).join('')}</div><div class="bottom-action"><span class="muted">${peekSelection.length}/${count} valittu · näet tiedot vain itse</span><button class="primary" data-action="peek-reveal" ${peekSelection.length !== count ? 'disabled' : ''}>${icon('eye')} Avaa valitut todisteet</button></div></section>`;
}
function game() {
  const p = state.players[state.turn];
  return `${topbar()}<main class="game-screen"><div class="game-heading"><div><div class="eyebrow">${esc(M.theme.title.toUpperCase())}</div><h1>Tutkintapöytä</h1></div><div class="current-player"><i class="player-dot c${state.turn}"></i><div><strong>${esc(p.name)}</strong><span>Kierros ${state.round} · ${state.players.filter(x => !x.eliminated).length} etsivää tutkinnassa</span></div><button class="icon-button" data-action="lock" aria-label="Peitä salaiset tiedot">${icon('lock')}</button></div></div>${statusPanel()}<nav class="view-tabs" aria-label="Pelin näkymät">${[['board', 'eye', 'Yhteinen ruudukko'], ['evidence', 'folder', 'Omat todisteet'], ['notes', 'book', 'Muistikirja']].map(([id, ic, text]) => `<button class="${view === id ? 'active' : ''}" data-action="view" data-value="${id}">${icon(ic)}<span>${text}</span>${id !== 'board' ? '<span class="private-tag">SALAINEN</span>' : ''}</button>`).join('')}</nav>${view === 'board' ? `${themeReference()}${tabs()}<div class="grids">${[0, 1, 2].map(g => grid(g)).join('')}</div><div class="board-footnote"><span><b class="inline-yes">✓</b> Liittyvät yhteen <b class="inline-no">×</b> Eivät liity yhteen</span><span>Etsi ja merkitse julkiset päätelmät itse.</span></div>${state.phase === 'turn' ? '<button class="text-button no-clues" data-action="no-clues">Minulla ei ole uutta jaettavaa</button>' : ''}<section class="log-section"><h2>Tutkinnan kulku <span>${state.logs.length} merkintää</span></h2>${state.logs.length ? `<ol class="activity-log">${state.logs.slice(0, 12).map(l => `<li><span class="log-mark ${l.kind}">${l.kind === 'yes' ? '✓' : l.kind === 'no' ? '×' : '·'}</span><div><strong>${esc(l.player)}</strong><p>${esc(l.text)}</p></div></li>`).join('')}</ol>` : '<p class="empty-log">Ensimmäinen johtolanka odottaa jakajaansa.</p>'}</section>` : view === 'evidence' ? `<div class="private-heading">${icon('lock')} Vain sinun näkemäsi todisteet. Kansioiden numerot eivät ole yhteistä tietoa.</div>${evidenceFolders()}` : `<div class="notes-heading"><p>Merkitse omat päätelmäsi: tyhjä → × → ✓ → tyhjä. Yhteiset tiedot on lukittu.</p>${state.aids ? '<button class="outline" data-action="deduce">Täydennä varmat päätelmät</button>' : '<span class="small">Päättelyapu ei ole käytössä.</span>'}</div>${tabs()}<div class="grids personal-grids">${[0, 1, 2].map(g => grid(g, true)).join('')}</div><label class="memo-label" for="memo">Omat huomiot</label><textarea id="memo" rows="3" maxlength="3000" placeholder="Mitä muut tietävät? Mitä tutkit seuraavaksi?">${esc(p.memo)}</textarea>`}</main>`;
}
function finish() {
  const f = state.folders.find(x => x.verdict === 1), win = state.winner !== null;
  return `${topbar()}<main class="ending"><div class="seal ${win ? '' : 'lost'}">${icon(win ? 'check' : 'moon')}</div><div class="eyebrow">TUTKINTA PÄÄTTYNYT</div><h1>${win ? 'Totuus tuli ilmi.' : 'Sumu nielaisi totuuden.'}</h1><p class="ending-lead">${win ? `${esc(state.players[state.winner].name)} ratkaisi tapauksen ${esc(M.theme.title)}.` : 'Kaikki etsivät esittivät väärän syytöksen. Tekijä jäi vapaalle jalalle.'}</p><div class="solution-cards">${[['suspect', 'MURHAAJA'], ['weapon', 'ASE'], ['place', 'TAPAHTUMAPAIKKA']].map(([t, label]) => `<div>${icon(M.ITEMS[t][f[t]].icon)}<span>${label}</span><h2>${esc(M.ITEMS[t][f[t]].name)}</h2></div>`).join('')}</div><p>Järvi vaikenee jälleen. Seuraava sekoitus tuo uuden tapauksen.</p><button class="primary" data-action="play-again">${icon('folder')} Uusi tapaus samalla ryhmällä</button><button class="text-button" data-action="new-group">Vaihda tutkintaryhmää</button></main>`;
}
function renderModal() {
  if (!modal) return '';
  let title = '', body = '';
  if (modal === 'solo-help') { title = 'Yksinpelin käsikirja'; body = window.MurhaSoloUI.help;
  } else if (modal === 'solo-surrender') { title = 'Paljastetaanko ratkaisu?'; body = '<p>Ratkaisu näytetään ja tämä tapaus päättyy.</p><div class="modal-actions"><button class="outline" data-action="close-modal">Jatka päättelyä</button><button class="danger" data-action="solo-confirm-surrender">Näytä ratkaisu</button></div>';
  } else if (modal === 'solo-restart') { title = 'Aloitetaanko uusi yksinpelitapaus?'; body = '<p>Nykyisen yksinpelitapauksen tilalle arvotaan uusi. Moninpelin tallennus säilyy.</p><div class="modal-actions"><button class="outline" data-action="close-modal">Jatka nykyistä</button><button class="danger" data-action="solo-new">Uusi tapaus</button></div>';
  } else if (modal === 'help') {
    title = 'Etsivän käsikirja';
    body = `<p>Ratkaise, kuka teki murhan, millä aseella ja missä. Pelatkaa <b>2–4 pelaajalla samalla laitteella</b>. Omia todisteita ei näytetä muille.</p><div class="help-steps"><section><b>01</b><div><h3>Neljä salaista kansiota</h3><p>Jokaisessa on yksi epäilty, ase, paikka ja tuomio. Jokainen epäilty, ase ja paikka esiintyy kerran. Yhdessä kansiossa on syyllinen, kolmessa syytön. Alussa jokainen etsivä valitsee eri kansion ja katsoo siitä kaksi korttia, ei tuomiota. Toisen jo valitsemaa aloituskansiota ei voi valita.</p></div></section><section><b>02</b><div><h3>Jaa tietoa, saat tietoa</h3><p>Valitse tyhjä ruutu yhteisestä ruudukosta. Jaa varma kielteinen tieto (×), niin saat paljastuskortin. Jaa varma yhteys (✓), niin saat katsoa kaksi erityyppistä todistetta eri kansioista. Myös tuomiota saa katsoa.</p></div></section><section><b>03</b><div><h3>Paljastuskortit</h3><p>Jokeri antaa katsoa yhden valitsemasi todisteen. Parikortti määrää kaksi todistetyyppiä, jotka katsot eri kansioista. Pakka sekoitetaan uudelleen sen loputtua.</p></div></section><section><b>04</b><div><h3>Päättele ja pidä kirjaa</h3><p>✓ sulkee muut saman rivin ja sarakkeen vaihtoehdot pois. Jaa ensin yksi varma merkintä. Sen jälkeen voit lisätä itse jatkopäätelmiä, jotka perustuvat vain taululla näkyviin tietoihin. Jos lisäät ✓-merkin, saat kahden vapaan todisteen palkkion. Huomaamatta jäänyt päätelmä voi olla seuraavan pelaajan jako. Muistikirjan omat merkinnät eivät paljasta mitään toisille.</p></div></section><section><b>05</b><div><h3>Esitä syytös</h3><p>Syytös on vuorosi ainoa toiminto. Valitse kansio, epäilty, ase ja paikka. Kaikkien pitää täsmätä ja tuomion olla syyllinen. Väärä syytös pudottaa sinut tutkinnasta; muut jatkavat. Jos kaikki erehtyvät, kukaan ei voita.</p></div></section></div><details><summary>Toteutuksen säännöt ja oletukset</summary><p>Tämä on Murdle-pelin pohjalta tehty epävirallinen paikallinen prototyyppi omilla suomalaisilla nimillä ja kuvituksella. Paljastuspakassa oletetaan olevan 6 samanlaista jokeria sekä 2 kutakin kolmesta parista: epäilty–ase, epäilty–paikka ja ase–paikka. Parikorttien jakaumaa ei ole varmistettu alkuperäisestä suomipakasta.</p><p>Peli tarkistaa jaettavan tiedon kaikista niistä ratkaisuista, jotka ovat mahdollisia omien nähtyjen todisteidesi ja yhteisen ruudukon perusteella. Julkisia päätelmiä ei lisätä automaattisesti. Muistikirjan päättelyapu on oletuksena pois; sen voi sallia uutta peliä aloitettaessa. Kun uutta jaettavaa ei ole, voit valita yhden kansiokortin paljastettavaksi kaikille, myös tuomion. Kortin vapaa valinta, loppuneen pakan uudelleensekoitus ja kaikkien pudonneiden pelin päättäminen ilman voittajaa ovat tämän sovituksen tulkintoja. Alussa jokainen etsivä valitsee eri kansion.</p><p>Salaisuudet peitetään pelaajavaihdossa ja sivua avattaessa. Tiedot tallennetaan tämän selaimen tallennustilaan. Samalla laitteella pelaaminen perustuu luottamukseen; tämä ei ole verkkomoninpeli.</p></details><details><summary>Asentaminen ja tallennus</summary><p>Chrome / Edge: käytä selaimen Asenna sovellus -toimintoa tai pelin asennuspainiketta, jos se näkyy. iPhone / iPad: Safari → Jaa → Lisää Koti-valikkoon. Asennus edellyttää HTTPS-osoitetta tai localhostia.</p><p>Ensimmäisen latauksen jälkeen peli toimii offline-tilassa. Peli jatkuu automaattisesti tallennuksesta. Selaintietojen poistaminen poistaa myös tallennuksen.</p></details>`;
  } else if (modal === 'restart') {
    title = 'Aloitetaanko uusi tutkinta?'; body = '<p>Nykyisen pelin tiedot korvataan. Tätä ei voi perua.</p><div class="modal-actions"><button class="outline" data-action="close-modal">Jatka nykyistä peliä</button><button class="danger" data-action="new-group">Aloita uusi peli</button></div>';
  } else if (modal === 'cell') {
    const { g, i } = selectedCell, [a, b] = M.PAIRS[g]; const deduction = state.phase === 'deduct';
    title = 'Mitä tiedät varmasti?';
    body = `<div class="relation-choice"><div>${icon(M.ITEMS[a][Math.floor(i / 4)].icon)}<strong>${esc(M.ITEMS[a][Math.floor(i / 4)].name)}</strong></div><span>&</span><div>${icon(M.ITEMS[b][i % 4].icon)}<strong>${esc(M.ITEMS[b][i % 4].name)}</strong></div></div><p>${deduction ? 'Jatkopäätelmän pitää seurata pelkästä yhteisestä taulusta. Salaisia todisteita ei saa käyttää.' : 'Valitse itse, mitä tiedät. Sovellus tarkistaa väitteesi paljastamatta ratkaisua etukäteen.'}</p><div class="share-options"><button class="share-no" data-action="share" data-value="false" ><b>×</b><strong>Eivät liity yhteen</strong><span>${deduction ? 'Lisää julkinen päätelmä' : 'Nosta paljastuskortti'}</span></button><button class="share-yes" data-action="share" data-value="true" ><b>✓</b><strong>Liittyvät yhteen</strong><span>${deduction ? 'Vahvista yhteys taulusta' : 'Katso kaksi todistetta'}</span></button></div>`;
  } else if (modal === 'accuse') {
    title = 'Kuka teki sen?';
    body = `<p>Syytös korvaa vuorosi muun toiminnon. Väärä vastaus pudottaa sinut pelistä.</p><form id="accuse-form"><label class="select-label">Todistekansio<select name="folder">${[0, 1, 2, 3].map(i => `<option value="${i}">Kansio ${i + 1}</option>`).join('')}</select></label>${M.TYPES.slice(0, 3).map(t => `<label class="select-label">${M.LABELS[t]}<select name="${t}">${M.ITEMS[t].map((x, i) => `<option value="${i}">${esc(x.name)}</option>`).join('')}</select></label>`).join('')}<button class="danger wide" type="submit">Vahvista lopullinen syytös</button></form>`;
  } else if (modal === 'no-clues') {
    title = 'Paljasta yksi todiste kaikille';
    body = `<p>Sinulla ei ole uutta varmaa yhteyttä jaettavana. Valitse yksi kansiokortti, jonka sisältö kerrotaan kaikille.</p><label class="select-label">Kansio<select id="reveal-folder">${[0, 1, 2, 3].map(i => `<option value="${i}">Kansio ${i + 1}</option>`).join('')}</select></label><label class="select-label">Todistetyyppi<select id="reveal-type">${M.TYPES.map(t => `<option value="${t}">${M.LABELS[t]}</option>`).join('')}</select></label><button class="primary wide" data-action="public-reveal">Paljasta kaikille</button>`;
  } else if (modal === 'revealed') {
    title = 'Uudet todisteesi';
    body = `<p>Nämä tiedot näet vain sinä. Ne on tallennettu omiin todisteisiisi.</p><div class="revealed-cards">${peekSelection.map(x => {
      const item = M.ITEMS[x.type][state.players[state.turn].seen[x.folder][x.type]];
      return `<div class="revealed-card ${x.type}"><span>KANSIO ${x.folder + 1} · ${M.LABELS[x.type].toUpperCase()}</span>${icon(item.icon)}<h3>${esc(item.name)}</h3></div>`;
    }).join('')}</div><button class="primary wide" data-action="close-modal">Jatka tutkintaa</button>`;
  } else if (modal === 'wrong') {
    title = 'Syytös ei pitänyt paikkaansa.';
    body = `<p>Poistut tutkinnasta. Älä kerro muille päätelmiäsi. Jäljellä olevat etsivät jatkavat tapauksen ratkomista.</p><button class="primary wide" data-action="close-modal">Selvä</button>`;
  }
  return `<div class="modal-backdrop"><section class="modal ${modal === 'help' ? 'help-modal' : ''}" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div class="modal-heading"><h2 id="modal-title">${title}</h2><button class="icon-button" data-action="close-modal" aria-label="Sulje">${icon('close')}</button></div><div class="modal-body">${body}</div></section></div>`;
}
function syncPublicNotes() {
  if (!state) return;
  state.players.forEach(p => state.board.forEach((g, x) => g.forEach((v, y) => { if (v !== null) p.notes[x][y] = v; })));
}
function render() {
  const previousClues = app.querySelector('.solo-clue-panel');
  const clueView = previousClues ? { id: previousClues.dataset.caseId, top: previousClues.scrollTop, reference: !!previousClues.querySelector('.solo-reference')?.open, brief: !!previousClues.querySelector('.solo-brief')?.open } : null;
  pressedControl = null;
  keyboardControl = null;
  M = window.Murha.forTheme(showMenu || (!state && !soloActive) ? selectedTheme : soloActive ? solo?.themeId : state?.themeId);
  syncPublicNotes();
  app.innerHTML = (showMenu ? setup() : soloActive ? window.MurhaSoloUI.render(solo, { icon, esc, topbar }) : !state ? setup() : state.phase === 'finished' ? finish() : !unlocked ? gate() : state.phase.startsWith('initial') ? initialScreen() : game()) + renderModal();
  const nextClues = app.querySelector('.solo-clue-panel');
  if (clueView && nextClues?.dataset.caseId === clueView.id) {
    nextClues.querySelector('.solo-reference').open = clueView.reference;
    nextClues.querySelector('.solo-brief').open = clueView.brief;
    nextClues.scrollTop = clueView.top;
  }
  if (modal) requestAnimationFrame(() => app.querySelector('.modal button, .modal select')?.focus());
}
// Bind a grid click to the exact DOM button on which a NEW gesture began.
// A delayed compatibility click must not target a replacement button after render().
app.addEventListener('pointerdown', e => { pressedControl = e.target.closest('[data-action]'); }, true);
app.addEventListener('touchstart', e => { pressedControl = e.target.closest('[data-action]'); }, { capture: true, passive: true });
app.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') keyboardControl = e.target.closest('[data-action]'); }, true);
app.addEventListener('pointercancel', () => { pressedControl = null; }, true);
app.addEventListener('touchcancel', () => { pressedControl = null; }, true);
app.addEventListener('click', e => {
  // iPad can deliver a second compatibility click after replacing the handoff view.
  // Consume the remainder of that gesture before enabling the newly exposed board.
  if (Date.now() < interactionBlockedUntil) { e.preventDefault(); e.stopImmediatePropagation(); return; }
  const el = e.target.closest('[data-action]'); if (!el || el.disabled) return;
  const action = el.dataset.action;
  const beganHere = pressedControl === el || keyboardControl === el;
  pressedControl = null; keyboardControl = null;
  if ((action === 'cell' || action === 'note' || action === 'solo-note') && !beganHere) { e.preventDefault(); e.stopImmediatePropagation(); return; }
  if (action === 'menu') { selectedTheme = M.theme.id; showMenu = true; soloActive = false; unlocked = false; setupMode = solo ? 'solo' : 'multi'; modal = null; localStorage.setItem('murha-active-mode', 'menu'); render(); window.scrollTo(0, 0); }
  else if (action === 'setup-mode') { setupMode = el.dataset.value; render(); }
  else if (action === 'solo-resume') { soloActive = true; showMenu = false; localStorage.setItem('murha-active-mode', 'solo'); render(); window.scrollTo(0, 0); }
  else if (action === 'multi-resume') { soloActive = false; showMenu = false; unlocked = false; localStorage.setItem('murha-active-mode', 'multi'); render(); }
  else if (action === 'solo-new') act(() => startSolo(solo?.level || 'normal', solo?.themeId || M.theme.id));
  else if (action === 'solo-note' && solo?.phase === 'playing') act(() => { const g = Number(el.dataset.grid), i = Number(el.dataset.cell); solo.notes[g][i] = solo.notes[g][i] === null ? false : solo.notes[g][i] === false ? true : null; });
  else if (action === 'solo-statement') act(() => { const i = Number(el.dataset.value); solo.statementChecked ||= [false,false,false,false]; solo.statementChecked[i] = !solo.statementChecked[i]; });
  else if (action === 'solo-clue') act(() => { const i = Number(el.dataset.value); solo.checked[i] = !solo.checked[i]; });
  else if (action === 'solo-tab') act(() => { solo.tab = Number(el.dataset.value); });
  else if (action === 'solo-hint') act(() => { const h = S.hint(solo); toast(h ? 'Yksi varma tieto lisättiin ruudukkoon ja lisävihjeisiin.' : (solo.statements?.length?'Ruudukko on jo oikein. Päättele vielä valehtelija lausunnoista.':'Ruudukko on jo täytetty oikein. Ratkaise vielä syyllinen rikosvihjeestä.')); });
  else if (action === 'solo-surrender') { modal = 'solo-surrender'; render(); }
  else if (action === 'solo-confirm-surrender') act(() => { solo.phase = 'revealed'; solo.finishedAt = Date.now(); modal = null; window.scrollTo(0, 0); });
  else if (action === 'help') { modal = soloActive ? 'solo-help' : 'help'; render(); }
  else if (action === 'restart') { modal = soloActive ? 'solo-restart' : 'restart'; render(); }
  else if (action === 'close-modal') { modal = null; render(); }
  else if (action === 'install') { if (installPrompt) { installPrompt.prompt(); installPrompt = null; render(); } }
  else if (action === 'unlock') { e.preventDefault(); e.stopPropagation(); interactionBlockedUntil = Date.now() + 500; unlocked = true; render(); }
  else if (action === 'lock') { unlocked = false; modal = null; render(); }
  else if (action === 'initial-folder') { const folder = Number(el.dataset.value); if (!M.initialFolders(state).includes(folder)) initialFolder = folder; render(); }
  else if (action === 'initial-type') { const t = el.dataset.type; initialTypes = initialTypes.includes(t) ? initialTypes.filter(x => x !== t) : [...initialTypes.slice(-1), t]; render(); }
  else if (action === 'initial-reveal') act(() => M.initial(state, initialFolder, initialTypes));
  else if (action === 'end') act(() => { M.next(state); unlocked = false; modal = null; initialFolder = 0; initialTypes = []; peekSelection = []; view = 'board'; window.scrollTo(0, 0); });
  else if (action === 'view') { view = el.dataset.value; render(); }
  else if (action === 'grid-tab') { gridTab = Number(el.dataset.value); render(); }
  else if (action === 'cell') { selectedCell = { g: Number(el.dataset.grid), i: Number(el.dataset.cell) }; modal = 'cell'; render(); }
  else if (action === 'share') act(() => { (state.phase === 'deduct' ? M.deduct : M.share)(state, selectedCell.g, selectedCell.i, el.dataset.value === 'true'); peekSelection = []; modal = null; window.scrollTo(0, 0); });
  else if (action === 'finish-deductions') act(() => { M.finishDeductions(state); peekSelection = []; window.scrollTo(0, 0); });
  else if (action === 'peek-select') {
    const x = { folder: Number(el.dataset.folder), type: el.dataset.type }, exists = peekSelection.some(y => x.folder === y.folder && x.type === y.type);
    if (exists) peekSelection = peekSelection.filter(y => !(x.folder === y.folder && x.type === y.type));
    else if (state.pending.kind === 'wild') peekSelection = [x];
    else { if (peekSelection.some(y => y.folder === x.folder || y.type === x.type)) { toast('Valitse eri todistetyyppi eri kansiosta.'); return; } if (peekSelection.length >= 2) { toast('Poista ensin yksi valinta.'); return; } peekSelection.push(x); }
    render();
  } else if (action === 'peek-reveal') act(() => { M.peek(state, peekSelection); modal = 'revealed'; });
  else if (action === 'note') act(() => { const g = Number(el.dataset.grid), i = Number(el.dataset.cell), p = state.players[state.turn]; if (state.board[g][i] === null) p.notes[g][i] = p.notes[g][i] === null ? false : p.notes[g][i] === false ? true : null; });
  else if (action === 'deduce' && state.aids) act(() => { const k = M.knowledge(state), p = state.players[state.turn]; k.forEach((g, x) => g.forEach((v, y) => { if (v !== null) p.notes[x][y] = v; })); toast('Varmat päätelmät lisättiin omaan muistikirjaasi.'); });
  else if (action === 'accuse' && state.phase === 'turn') { modal = 'accuse'; render(); }
  else if (action === 'no-clues') {
    const k = M.knowledge(state), any = k.some((g, x) => g.some((v, y) => v !== null && state.board[x][y] === null));
    if (any) toast('Sinulla on vielä varmaa tietoa jaettavana. Tarkista omat todisteesi ja yhteinen taulu.');
    else { modal = 'no-clues'; render(); }
  } else if (action === 'public-reveal') act(() => { M.reveal(state, Number(document.getElementById('reveal-folder').value), document.getElementById('reveal-type').value); modal = null; toast('Todiste julkaistiin tutkinnan kulkuun ja kaikkien todisteisiin.'); });
  else if (action === 'new-group') { state = null; unlocked = false; modal = null; try { localStorage.removeItem(KEY); } catch {} render(); window.scrollTo(0, 0); }
  else if (action === 'play-again') act(() => { state = M.create(state.players.map(p => p.name), { aids: state.aids, themeId: state.themeId }); unlocked = false; modal = null; initialTypes = []; initialFolder = 0; gridTab = 0; view = 'board'; });
});
app.addEventListener('change', e => {
  if (e.target.id === 'theme-choice') { const count = document.querySelector('[name=count]:checked')?.value || '2'; const names = [...document.querySelectorAll('#name-fields input')].map(x => x.value); const aids = !!document.querySelector('[name=aids]')?.checked; const level = document.querySelector('#solo-setup-form [name=level]')?.value; selectedTheme = e.target.value; render(); const radio = document.querySelector('[name=count][value="' + count + '"]'); if (radio) { radio.checked = true; document.getElementById('name-fields').innerHTML = nameFields(Number(count), names); document.querySelector('[name=aids]').checked = aids; } if (level && document.querySelector('#solo-setup-form [name=level]')) document.querySelector('#solo-setup-form [name=level]').value = level; } 
  if (soloActive && e.target.closest('#solo-accuse-form') && ['suspect','weapon','place'].includes(e.target.name)) { solo.accusation[e.target.name] = e.target.value === '' ? '' : Number(e.target.value); save(); }
  if (e.target.name === 'count') { const values = [...app.querySelectorAll('#name-fields input')].map(x => x.value); document.getElementById('name-fields').innerHTML = nameFields(Number(e.target.value), values); }
});
app.addEventListener('input', e => { if (e.target.id === 'solo-memo') { solo.memo = e.target.value; save(); } else if (e.target.id === 'memo') { state.players[state.turn].memo = e.target.value; save(); } });
app.addEventListener('submit', e => {
  e.preventDefault(); const fd = new FormData(e.target);
  if (e.target.id === 'solo-setup-form') act(() => startSolo(fd.get('level'), fd.get('theme')));
  else if (e.target.id === 'solo-accuse-form') act(() => { const correct = S.accuse(solo, Object.fromEntries(['suspect','weapon','place'].map(t => [t, fd.get(t) === '' ? null : Number(fd.get(t))]))); if (correct) window.scrollTo(0,0); });
  else if (e.target.id === 'setup-form') act(() => { soloActive = false; showMenu = false; localStorage.setItem('murha-active-mode', 'multi'); const n = Number(fd.get('count')); state = M.create(Array.from({ length: n }, (_, i) => fd.get('player' + i) || 'Etsivä ' + (i + 1)), { aids: fd.has('aids'), themeId: fd.get('theme') }); unlocked = false; window.scrollTo(0, 0); });
  else if (e.target.id === 'accuse-form') act(() => { const correct = M.accuse(state, ...['folder', 'suspect', 'weapon', 'place'].map(t => Number(fd.get(t)))); modal = correct || state.phase === 'finished' ? null : 'wrong'; window.scrollTo(0, 0); });
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && modal) { modal = null; render(); }
  if (e.key === 'Tab' && modal) {
    const focusable = [...app.querySelectorAll('.modal button:not([disabled]), .modal input, .modal select, .modal summary, .modal textarea')];
    const first = focusable[0], last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
  }
});
// App switch and screen lock hide all private information immediately.
document.addEventListener('visibilitychange', () => { if (document.hidden && state && state.phase !== 'finished') { unlocked = false; modal = null; render(); } });
window.MurhaSoloUI.landscape.addEventListener('change', () => { if (soloActive && !showMenu) render(); });
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installPrompt = e; render(); });
if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
render();
