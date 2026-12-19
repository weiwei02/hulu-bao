const assert = require('assert');
const registry = require('../games/registry');
const appJson = require('../app.json');
const store = require('../core/store');

const readyGames = registry.filter(g => g.status === 'ready');
assert(readyGames.length >= 1, '至少应有一个可玩游戏');
const subNames = new Set((appJson.subpackages || []).map(s => s.name));
for (const g of readyGames) {
  assert(g.subpackage, `可玩游戏 ${g.id} 必须声明 subpackage`);
  assert(subNames.has(g.subpackage), `app.json 缺少分包 ${g.subpackage}`);
}

store.reset();
const p1 = store.createProfile('小红', '🐱');
store.saveGame('pupu-detective', { bestScores: { case_01: 95 } });
const p2 = store.createProfile('小明', '🐶');
assert.notStrictEqual(p1.id, p2.id);
const p2Data = store.game('pupu-detective', () => ({ bestScores: {} }));
assert.strictEqual(p2Data.bestScores.case_01, undefined, '不同队员存档必须隔离');
store.switchProfile(p1.id);
assert.strictEqual(store.game('pupu-detective', () => ({})).bestScores.case_01, 95);
console.log('platform.test.js PASS');
