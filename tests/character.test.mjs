import test from 'node:test';
import assert from 'node:assert/strict';
import { createDefaultConfig, normalizeConfig, selectAsset, selectColor, resolveLayers, configsEqual, skinColor } from '../src/character/config.js';
import { DRAW_ORDER, EDITOR_ORDER, MANIFEST } from '../src/character/manifest.js';

test('default config covers every category and is valid for the server shape', () => {
  const c = createDefaultConfig();
  assert.deepEqual(Object.keys(c.layers).sort(), [...EDITOR_ORDER].sort());
  for (const l of Object.values(c.layers)) assert.equal(typeof l.assetId, 'string');
});

test('normalize repairs garbage and unknown assets', () => {
  assert.deepEqual(normalizeConfig(null), createDefaultConfig());
  const n = normalizeConfig({ layers: { hair: { assetId: 'removed-part' }, eyes: { assetId: 'happy', color: '#1F2937' } } });
  assert.equal(n.layers.hair.assetId, 'short');
  assert.equal(n.layers.eyes.assetId, 'happy');
});

test('selectAsset does not mutate and keeps a valid colour', () => {
  const a = createDefaultConfig();
  const frozen = JSON.stringify(a);
  const b = selectColor(a, 'hair', '#EC4899');
  const c = selectAsset(b, 'hair', 'long');
  assert.equal(JSON.stringify(a), frozen);
  assert.equal(c.layers.hair.assetId, 'long');
  assert.equal(c.layers.hair.color, '#EC4899');
  assert.equal(selectAsset(a, 'hair', 'nope'), a);
  assert.equal(selectColor(a, 'hair', '#123456'), a);
});

test('resolveLayers is ordered back to front and tokens are resolved', () => {
  const cfg = selectAsset(createDefaultConfig(), 'skin', 'tone-5');
  const layers = resolveLayers(cfg);
  const cats = layers.map((l) => l.category);
  assert.deepEqual(cats, DRAW_ORDER.filter((c) => cats.includes(c)));
  assert.equal(cats[0], 'backgrounds');
  const body = layers.find((l) => l.category === 'body');
  assert.ok(body.shapes.some((s) => s.fill === skinColor(cfg)));
  for (const l of layers) for (const s of l.shapes) {
    assert.notEqual(s.fill, '$skin'); assert.notEqual(s.fill, '$color');
    assert.notEqual(s.stroke, '$color');
  }
});

test('none parts draw nothing and every manifest part is well formed', () => {
  const cfg = selectAsset(createDefaultConfig(), 'hair', 'none');
  assert.ok(!resolveLayers(cfg).some((l) => l.category === 'hair'));
  for (const [cat, list] of Object.entries(MANIFEST)) {
    const ids = list.map((a) => a.id);
    assert.equal(new Set(ids).size, ids.length, `${cat} has duplicate ids`);
    for (const a of list) {
      assert.ok(a.id.length <= 100);
      for (const s of a.shapes) assert.ok(['rect', 'ellipse', 'circle', 'path'].includes(s.t));
      if (a.colors) for (const col of a.colors) assert.ok(col.length <= 32);
    }
  }
});

test('configsEqual', () => {
  const a = createDefaultConfig();
  assert.ok(configsEqual(a, normalizeConfig(a)));
  assert.ok(!configsEqual(a, selectAsset(a, 'mouth', 'open')));
});
