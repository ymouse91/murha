const assert = require('node:assert/strict');
const M = require('../engine.js');
function fixture(n = 2) {
  const s = M.create(Array.from({ length: n }, (_, i) => 'Etsivä ' + (i + 1)));
  s.folders = [0, 1, 2, 3].map(i => ({ suspect: i, weapon: i, place: i, verdict: i === 2 ? 1 : 0 }));
  return s;
}
// Starting folders belong to distinct players, including after save/reload.
for (const n of [2,3,4]) {
 let setup=fixture(n);const order=[2,0,3,1];
 for(let turn=0;turn<n;turn++){
  const before=JSON.stringify(setup);
  for(const reserved of order.slice(0,turn))assert.throws(()=>M.initial(setup,reserved,['suspect','weapon']),/jo valinnut/);
  for(const invalid of [-1,4,0.5,null])assert.throws(()=>M.initial(setup,invalid,['suspect','weapon']));
  assert.equal(JSON.stringify(setup),before,'Rejected selection changed the game');
  M.initial(setup,order[turn],['suspect','weapon']);
  assert.equal(setup.players[turn].initialFolder,order[turn]);
  setup=JSON.parse(JSON.stringify(setup));M.next(setup);
 }
 assert.equal(setup.phase,'turn');assert.equal(new Set(M.initialFolders(setup)).size,n);
 // The reservation only limits setup; later investigation may revisit a folder.
 assert.doesNotThrow(()=>M.read(setup,0,order[1],'place'));
}
const legacySetup=fixture(3);M.initial(legacySetup,2,['suspect','place']);M.next(legacySetup);
legacySetup.players.forEach(p=>delete p.initialFolder);
assert.deepEqual(M.initialFolders(legacySetup),[2]);
assert.throws(()=>M.initial(legacySetup,2,['suspect','weapon']),/jo valinnut/);
M.initial(legacySetup,0,['suspect','weapon']);M.next(legacySetup);
assert.deepEqual(M.initialFolders(legacySetup),[2,0]);
const s = fixture();
assert.equal(s.deck.length, 12);
assert.equal(s.deck.filter(c => c.kind === 'wild').length, 6);
for (const pair of [['suspect', 'weapon'], ['suspect', 'place'], ['weapon', 'place']]) assert.equal(s.deck.filter(c => JSON.stringify(c.types) === JSON.stringify(pair)).length, 2);
assert.throws(() => M.initial(s, 0, ['suspect', 'verdict']));
M.initial(s, 0, ['suspect', 'weapon']); M.next(s);
M.initial(s, 1, ['suspect', 'place']); M.next(s);
assert.equal(s.turn, 0); assert.equal(s.phase, 'turn');
assert.deepEqual(s.players[1].seen[0], {});
const k = M.knowledge(s);
assert.equal(k[0][0], true);
assert.equal(k[0][1], false);
assert.equal(k[0][5], null);
assert.throws(() => M.share(s, 0, 5, true), /päätellä/);
assert.throws(() => M.share(s, 0, 0, false), /päätellä/);
M.share(s, 0, 0, true);
assert.equal(s.phase, 'deduct');
assert.equal(s.board[0][1], null);
M.deduct(s, 0, 1, false);
M.deduct(s, 0, 4, false);
M.finishDeductions(s);
assert.equal(s.phase, 'peek'); assert.equal(s.pending.kind, 'free');
assert.equal(s.board[0][1], false); assert.equal(s.board[0][4], false);
assert.throws(() => M.peek(s, [{ folder: 0, type: 'place' }, { folder: 0, type: 'verdict' }]));
assert.throws(() => M.peek(s, [{ folder: 0, type: 'place' }, { folder: 1, type: 'place' }]));
M.peek(s, [{ folder: 2, type: 'verdict' }, { folder: 0, type: 'place' }]);
assert.equal(s.players[0].seen[2].verdict, 1);
assert.equal(s.players[1].seen[2].verdict, undefined);
assert.equal(s.phase, 'done');
assert.throws(() => M.accuse(s, 2, 2, 2, 2));
M.next(s); assert.equal(s.turn, 1);
assert.equal(M.accuse(s, 1, 1, 1, 1), false); assert.equal(s.players[1].eliminated, true);
M.next(s); assert.equal(s.turn, 0); assert.equal(s.round, 2);
assert.equal(M.accuse(s, 2, 2, 2, 2), true); assert.equal(s.phase, 'finished'); assert.equal(s.winner, 0);

const wild = fixture(); wild.phase = 'turn';
M.read(wild, 0, 0, 'suspect'); M.read(wild, 0, 0, 'weapon');
wild.deck = [M.DISCOVERY[0]];
M.share(wild, 0, 1, false); M.finishDeductions(wild); assert.equal(wild.pending.kind, 'wild');
assert.throws(() => M.peek(wild, [{ folder: 0, type: 'weapon' }, { folder: 1, type: 'place' }]));
M.peek(wild, [{ folder: 3, type: 'verdict' }]);
assert.equal(wild.players[0].seen[3].verdict, 0);
M.next(wild);
M.read(wild, 1, 0, 'suspect'); M.read(wild, 1, 0, 'weapon');
M.share(wild, 0, 2, false); M.finishDeductions(wild); assert.equal(wild.pending.kind, 'wild'); // discard recycling

const pair = fixture(); pair.phase = 'turn'; M.read(pair, 0, 0, 'suspect'); M.read(pair, 0, 0, 'weapon');
pair.deck = [M.DISCOVERY.find(c => c.kind === 'pair' && c.types.includes('place') && c.types.includes('weapon'))];
M.share(pair, 0, 1, false); M.finishDeductions(pair);
assert.throws(() => M.peek(pair, [{ folder: 0, type: 'suspect' }, { folder: 1, type: 'weapon' }]));
M.peek(pair, [{ folder: 0, type: 'place' }, { folder: 1, type: 'weapon' }]);
assert.equal(pair.players[0].seen[1].weapon, 1);

const bonus = fixture(); bonus.phase = 'turn';
bonus.folders[0].weapon = 3; bonus.folders[3].weapon = 0;
bonus.board[0][0] = false; bonus.board[0][1] = false;
M.read(bonus, 0, 3, 'suspect'); M.read(bonus, 0, 3, 'weapon');
// Suspect 0 cannot hold weapon 2, because weapon 2 is in a known different folder.
M.read(bonus, 0, 2, 'weapon'); M.read(bonus, 0, 0, 'suspect');
M.share(bonus, 0, 2, false);
assert.equal(bonus.board[0][3], null); M.deduct(bonus, 0, 3, true); M.finishDeductions(bonus); assert.equal(bonus.pending.kind, 'free');

const pub = fixture(); pub.phase = 'turn'; pub.board[0][0] = true; pub.board[2][0] = true;
const pk = M.publicKnowledge(pub); assert.equal(pk[1][0], true); // transitive deduction
pub.board = pk;
M.reveal(pub, 0, 'suspect');
assert.equal(pub.phase, 'done'); assert.equal(pub.players[1].seen[0].suspect, 0);

const lost = fixture(); lost.phase = 'turn';
M.accuse(lost, 0, 0, 0, 0); M.next(lost); M.accuse(lost, 0, 0, 0, 0);
assert.equal(lost.phase, 'finished'); assert.equal(lost.winner, null);

for (let run = 0; run < 15; run++) {
  const random = M.create(['A', 'B', 'C', 'D']);
  for (const t of ['suspect', 'weapon', 'place']) assert.equal(new Set(random.folders.map(f => f[t])).size, 4);
  assert.equal(random.folders.reduce((sum, f) => sum + f.verdict, 0), 1);
  random.phase = 'turn';
  for (let p = 0; p < 4; p++) for (let f = 0; f < 4; f++) for (const t of M.TYPES) M.read(random, p, f, t);
  const exact = M.matrix(Object.fromEntries(['suspect', 'weapon', 'place'].map(t => [t, random.folders.map(f => f[t])])));
  assert.deepEqual(M.knowledge(random), exact);
}
console.log('Engine checks passed: setup, deck, private knowledge, deduction, legal moves, rewards, recycling, accusations.');

// An overlooked public inference remains available as the next player's main share.
const overlooked = fixture(); overlooked.phase = 'turn';
M.read(overlooked, 0, 0, 'suspect'); M.read(overlooked, 0, 0, 'weapon');
M.share(overlooked, 0, 0, true);
assert.equal(overlooked.board[0][1], null);
// Private evidence cannot be used for additional public deductions.
M.read(overlooked, 0, 1, 'suspect'); M.read(overlooked, 0, 1, 'place');
assert.throws(() => M.deduct(overlooked, 2, 5, true), /julkisesta/);
M.finishDeductions(overlooked);
M.peek(overlooked, [{folder:2,type:'verdict'},{folder:3,type:'place'}]);
M.next(overlooked);
assert.deepEqual(overlooked.players[1].seen, [{},{},{},{}]);
M.share(overlooked, 0, 1, false);
assert.equal(overlooked.phase, 'deduct');
assert.equal(overlooked.board[0][2], null);
M.finishDeductions(overlooked);
assert.notEqual(overlooked.pending.kind, 'free');
assert.equal(M.create(['A','B']).aids, false);
assert.equal(M.create(['A','B'], {aids:true}).aids, true);

// Place–suspect orientation must also work for off-diagonal relationships.
assert.deepEqual(M.PAIRS[2], ['place','suspect']);
const oriented = fixture(); oriented.phase = 'turn';
oriented.folders[0].place = 2; oriented.folders[2].place = 0;
M.read(oriented, 0, 0, 'suspect'); M.read(oriented, 0, 0, 'place');
assert.equal(M.knowledge(oriented)[2][8], true);
assert.equal(M.knowledge(oriented)[2][0], false);
M.share(oriented, 2, 8, true);
assert.equal(oriented.board[2][8], true);
assert.match(oriented.logs[0].text, /Sumulahden venelaituri ↔ Kaarlo Korpela/);
const legacy = fixture(); delete legacy.gridVersion;
legacy.board[2][2] = true; legacy.players[0].notes[2][7] = false;
M.migrate(legacy);
assert.equal(legacy.board[2][8], true); assert.equal(legacy.board[2][2], null);
assert.equal(legacy.players[0].notes[2][13], false);
const converted = JSON.stringify(legacy); M.migrate(legacy); assert.equal(JSON.stringify(legacy), converted);
