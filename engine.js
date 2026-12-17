(function (root, factory) {
  const api = factory(typeof module === 'object' && module.exports ? require('./themes.js') : root.MurhaThemes);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Murha = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (T) {
  'use strict';
  const TYPES = ['suspect', 'weapon', 'place', 'verdict'];
  const LABELS = { suspect: 'Epäilty', weapon: 'Ase', place: 'Paikka', verdict: 'Tuomio' };
  const BASE_THEME = T.get('sumulahti');
  const SUSPECTS = BASE_THEME.suspects, WEAPONS = BASE_THEME.weapons, PLACES = BASE_THEME.places;
  const ITEMS = { suspect: SUSPECTS, weapon: WEAPONS, place: PLACES,
    verdict: [{ name: 'Syytön', short: 'Syytön', icon: 'shield' }, { name: 'Syyllinen', short: 'Syyllinen', icon: 'eye' }] };
  const PAIRS = [['suspect', 'weapon'], ['weapon', 'place'], ['place', 'suspect']];
  const DISCOVERY = [
    ...Array.from({ length: 6 }, (_, id) => ({ id: 'wild-' + id, kind: 'wild', name: 'Nimetön vihje', types: [] })),
    ...[['suspect', 'weapon'], ['suspect', 'place'], ['weapon', 'place']].flatMap((types, n) =>
      [0, 1].map(i => ({ id: 'pair-' + n + '-' + i, kind: 'pair', types,
        name: ['Unohtunut silminnäkijä', 'Kylän puheenaihe', 'Rikospaikan jälki'][n] })))
  ];
  function shuffle(a) {
    const b = [...a];
    for (let i = b.length - 1; i > 0; i--) {
      let n;
      if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
        const x = new Uint32Array(1), limit = Math.floor(4294967296 / (i + 1)) * (i + 1);
        do { crypto.getRandomValues(x); } while (x[0] >= limit);
        n = x[0] % (i + 1);
      } else n = Math.floor(Math.random() * (i + 1));
      [b[i], b[n]] = [b[n], b[i]];
    }
    return b;
  }
  function permutations(a) { return a.length ? a.flatMap((v, i) => permutations(a.filter((_, j) => i !== j)).map(p => [v, ...p])) : [[]]; }
  const PERMS = permutations([0, 1, 2, 3]);
  const blankGrid = () => PAIRS.map(() => Array(16).fill(null));
  function create(names, options = {}) {
    if (names.length < 2 || names.length > 4) throw Error('Valitse 2–4 pelaajaa.');
    const columns = [shuffle([0, 1, 2, 3]), shuffle([0, 1, 2, 3]), shuffle([0, 1, 2, 3]), shuffle([1, 0, 0, 0])];
    return { version: 1, themeId: T.get(options.themeId).id, gridVersion: 2, rulesVersion: 2, aids: !!options.aids, id: Date.now(), phase: 'initial', turn: 0, round: 1,
      folders: Array.from({ length: 4 }, (_, i) => Object.fromEntries(TYPES.map((t, j) => [t, columns[j][i]]))),
      players: names.map((name, i) => ({ name: name.trim().slice(0, 24) || 'Etsivä ' + (i + 1), initialFolder: null, seen: Array.from({ length: 4 }, () => ({})), notes: blankGrid(), memo: '', eliminated: false })),
      board: blankGrid(), deck: shuffle(DISCOVERY), discards: [], pending: null, logs: [], winner: null };
  }
  function read(s, player, folder, type) {
    if (!Number.isInteger(folder) || folder < 0 || folder > 3 || !TYPES.includes(type)) throw Error('Virheellinen todiste.');
    const value = s.folders[folder][type];
    s.players[player].seen[folder][type] = value;
    return value;
  }
  function migrate(s) {
    if (s.gridVersion === 2) return s;
    const transpose = grid => Array.from({ length: 16 }, (_, i) => grid[(i % 4) * 4 + Math.floor(i / 4)]);
    s.board[2] = transpose(s.board[2]);
    s.players.forEach(p => { p.notes[2] = transpose(p.notes[2]); });
    s.gridVersion = 2;
    return s;
  }
  function initialFolders(s) {
    return s.players.flatMap((p, i) => {
      if (Number.isInteger(p.initialFolder)) return [p.initialFolder];
      // Older saves did not record the choice. During setup, the two seen
      // cards identify each completed player's starting folder unambiguously.
      if (s.phase.startsWith('initial') && (i < s.turn || (i === s.turn && s.phase === 'initial-done'))) {
        const folder = p.seen.findIndex(cards => TYPES.slice(0, 3).filter(t => Object.hasOwn(cards, t)).length >= 2);
        if (folder >= 0) return [folder];
      }
      return [];
    });
  }
  function initial(s, folder, types) {
    if (s.phase !== 'initial' || types.length !== 2 || new Set(types).size !== 2 || types.some(t => !TYPES.slice(0, 3).includes(t))) throw Error('Valitse kaksi eri todistetyyppiä.');
    if (!Number.isInteger(folder) || folder < 0 || folder > 3) throw Error('Valitse todistekansio.');
    if (initialFolders(s).includes(folder)) throw Error('Toinen etsivä on jo valinnut tämän aloituskansion. Valitse vapaa kansio.');
    types.forEach(t => read(s, s.turn, folder, t));
    s.players[s.turn].initialFolder = folder;
    s.phase = 'initial-done';
  }
  function matrix(columns) {
    return PAIRS.map(([a, b]) => Array.from({ length: 16 }, (_, n) => columns[a].some((v, f) => v === Math.floor(n / 4) && columns[b][f] === n % 4)));
  }
  const PUBLIC_MODELS = PERMS.flatMap(w => PERMS.map(p => matrix({ suspect: [0, 1, 2, 3], weapon: w, place: p })));
  function fits(m, board) { return board.every((g, i) => g.every((v, j) => v === null || m[i][j] === v)); }
  function consensus(models) {
    if (!models.length) throw Error('Todisteet ovat ristiriidassa.');
    return PAIRS.map((_, g) => Array.from({ length: 16 }, (_, i) => {
      const v = models[0][g][i]; return models.every(m => m[g][i] === v) ? v : null;
    }));
  }
  function publicKnowledge(s) { return consensus(PUBLIC_MODELS.filter(m => fits(m, s.board))); }
  function knowledge(s, player = s.turn) {
    const seen = s.players[player].seen, candidates = {};
    for (const t of TYPES.slice(0, 3)) candidates[t] = PERMS.filter(p => seen.every((f, i) => f[t] === undefined || f[t] === p[i]));
    const models = [];
    for (const a of candidates.suspect) for (const b of candidates.weapon) for (const c of candidates.place) {
      const m = matrix({ suspect: a, weapon: b, place: c }); if (fits(m, s.board)) models.push(m);
    }
    return consensus(models);
  }
  function share(s, g, i, value) {
    const ITEMS = forTheme(s.themeId).ITEMS;
    if (s.phase !== 'turn' || s.pending) throw Error('Toiminto ei ole nyt käytettävissä.');
    if (![true, false].includes(value) || !s.board[g] || !Number.isInteger(i) || i < 0 || i > 15) throw Error('Virheellinen merkintä.');
    if (s.board[g][i] !== null) throw Error('Tieto on jo yhteinen.');
    if (knowledge(s)[g][i] !== value) throw Error('Et vielä voi päätellä tätä varmasti omista todisteistasi.');
    s.board[g][i] = value;
    const [a, b] = PAIRS[g];
    s.logs.unshift({ player: s.players[s.turn].name, text: ITEMS[a][Math.floor(i / 4)].name + (value ? ' ↔ ' : ' ≠ ') + ITEMS[b][i % 4].name, kind: value ? 'yes' : 'no' });
    s.turnHasTick = value;
    s.phase = 'deduct';
  }
  function deduct(s, g, i, value) {
    const ITEMS = forTheme(s.themeId).ITEMS;
    if (s.phase !== 'deduct') throw Error('Jatkopäätelmät tehdään oman jaon jälkeen.');
    if (![true, false].includes(value) || !s.board[g] || !Number.isInteger(i) || i < 0 || i > 15) throw Error('Virheellinen merkintä.');
    if (s.board[g][i] !== null) throw Error('Tieto on jo yhteinen.');
    if (publicKnowledge(s)[g][i] !== value) throw Error('Tämä ei seuraa pelkästä julkisesta taulusta. Jatkopäätelmässä ei saa käyttää salaisia todisteita.');
    s.board[g][i] = value;
    if (value) s.turnHasTick = true;
    const [a, b] = PAIRS[g];
    s.logs.unshift({ player: s.players[s.turn].name, text: 'Jatkopäätelmä: ' + ITEMS[a][Math.floor(i / 4)].name + (value ? ' ↔ ' : ' ≠ ') + ITEMS[b][i % 4].name, kind: value ? 'yes' : 'no' });
  }
  function finishDeductions(s) {
    if (s.phase !== 'deduct') throw Error('Jaa ensin yksi johtolanka.');
    if (s.turnHasTick) s.pending = { kind: 'free', name: 'Vahvistettu yhteys', selections: [] };
    else {
      if (!s.deck.length) { s.deck = shuffle(s.discards); s.discards = []; }
      const card = s.deck.pop(); s.discards.push(card);
      s.pending = { ...card, selections: [] };
    }
    delete s.turnHasTick;
    s.phase = 'peek';
  }
  function peek(s, selections) {
    if (s.phase !== 'peek' || !s.pending) throw Error('Et voi katsoa todisteita nyt.');
    const p = s.pending;
    const count = p.kind === 'wild' ? 1 : 2;
    if (selections.length !== count) throw Error('Valitse ' + count + ' todistetta.');
    selections.forEach(x => { if (!TYPES.includes(x.type) || !Number.isInteger(x.folder) || x.folder < 0 || x.folder > 3) throw Error('Virheellinen todiste.'); });
    if (count === 2 && (selections[0].folder === selections[1].folder || selections[0].type === selections[1].type)) throw Error('Valitse eri tyypit eri kansioista.');
    if (p.kind === 'pair' && !p.types.every(t => selections.some(x => x.type === t))) throw Error('Valitse paljastuskortin määräämät tyypit.');
    selections.forEach(x => read(s, s.turn, x.folder, x.type));
    s.pending = null; s.phase = 'done';
  }
  function reveal(s, folder, type) {
    const ITEMS = forTheme(s.themeId).ITEMS;
    if (s.phase !== 'turn') throw Error('Toiminto ei ole nyt käytettävissä.');
    const k = knowledge(s);
    if (k.some((g, x) => g.some((v, y) => v !== null && s.board[x][y] === null))) throw Error('Sinulla on vielä jaettavaa tietoa.');
    if (!TYPES.includes(type) || !Number.isInteger(folder) || folder < 0 || folder > 3) throw Error('Valitse todiste.');
    const value = s.folders[folder][type];
    s.players.forEach((_, p) => read(s, p, folder, type));
    s.logs.unshift({ player: s.players[s.turn].name, text: 'Kansio ' + (folder + 1) + ': ' + LABELS[type] + ' — ' + ITEMS[type][value].name, kind: 'reveal' });
    s.phase = 'done';
  }
  function accuse(s, folder, suspect, weapon, place) {
    const { SUSPECTS, WEAPONS, PLACES } = forTheme(s.themeId);
    if (s.phase !== 'turn') throw Error('Syytös tehdään vuoron ainoana toimintona.');
    if (![folder, suspect, weapon, place].every(v => Number.isInteger(v) && v >= 0 && v < 4)) throw Error('Täydennä syytös.');
    const f = s.folders[folder], correct = f.verdict === 1 && f.suspect === suspect && f.weapon === weapon && f.place === place;
    s.logs.unshift({ player: s.players[s.turn].name, text: 'Syytös: ' + SUSPECTS[suspect].name + ', ' + WEAPONS[weapon].name + ', ' + PLACES[place].name + '. ' + (correct ? 'Oikein.' : 'Väärin. Etsivä poistui tutkinnasta.'), kind: 'accuse' });
    if (correct) { s.winner = s.turn; s.phase = 'finished'; }
    else {
      s.players[s.turn].eliminated = true;
      s.phase = s.players.every(p => p.eliminated) ? 'finished' : 'done';
    }
    return correct;
  }
  function next(s) {
    if (s.phase === 'initial-done') {
      if (s.turn < s.players.length - 1) { s.turn++; s.phase = 'initial'; }
      else { s.turn = 0; s.phase = 'turn'; }
    } else if (s.phase === 'done') {
      do { s.turn = (s.turn + 1) % s.players.length; if (s.turn === 0) s.round++; } while (s.players[s.turn].eliminated);
      s.phase = 'turn';
    } else throw Error('Viimeistele vuoro ensin.');
  }
  function forTheme(id) { const theme = T.get(id); return { ...api, theme, SUSPECTS: theme.suspects, WEAPONS: theme.weapons, PLACES: theme.places, ITEMS: { ...ITEMS, suspect: theme.suspects, weapon: theme.weapons, place: theme.places } }; }
  const api = { theme: BASE_THEME, THEMES: T.list, getTheme: T.get, traitDetails: T.details, forTheme, TYPES, LABELS, SUSPECTS, WEAPONS, PLACES, ITEMS, PAIRS, DISCOVERY, create, migrate, initialFolders, initial, read, knowledge, publicKnowledge, share, deduct, finishDeductions, peek, reveal, accuse, next, blankGrid, matrix };
  return api;
});
