// Pure character-config logic (no React). Config shape matches the API:
// { layers: { [category]: { assetId, color? } } }
import { DRAW_ORDER, EDITOR_ORDER, MANIFEST, SKIN_TONES, defaultColorFor, getAsset } from './manifest';

const DEFAULT_LAYERS = {
  body: 'round',
  skin: 'tone-2',
  eyes: 'round',
  eyebrows: 'soft',
  mouth: 'smile',
  hair: 'short',
  clothing: 'tee',
  shoes: 'sneakers',
  accessories: 'none',
  backgrounds: 'plain',
};

export function createDefaultConfig() {
  const layers = {};
  for (const cat of EDITOR_ORDER) {
    const asset = getAsset(cat, DEFAULT_LAYERS[cat]);
    const layer = { assetId: asset.id };
    const color = defaultColorFor(asset);
    if (color) layer.color = color;
    layers[cat] = layer;
  }
  return { layers };
}

// Accepts any (possibly old or malformed) config and returns a safe, complete one.
// Unknown parts fall back to the default, so remixing never crashes on a removed asset.
export function normalizeConfig(config) {
  const base = createDefaultConfig();
  const src = config && typeof config === 'object' && config.layers && typeof config.layers === 'object' ? config.layers : {};
  for (const cat of EDITOR_ORDER) {
    const layer = src[cat];
    if (!layer || typeof layer !== 'object') continue;
    const asset = getAsset(cat, layer.assetId);
    if (!asset) continue;
    const next = { assetId: asset.id };
    if (asset.colors) {
      next.color = typeof layer.color === 'string' && layer.color ? layer.color : defaultColorFor(asset);
    }
    base.layers[cat] = next;
  }
  return base;
}

// Returns a NEW config with one category changed. Never mutates the input.
export function selectAsset(config, category, assetId) {
  const asset = getAsset(category, assetId);
  if (!asset) return config;
  const prev = config.layers[category];
  const layer = { assetId: asset.id };
  if (asset.colors) {
    // Keep the colour the user already picked when it is valid for the new part.
    layer.color = prev && prev.color && asset.colors.includes(prev.color) ? prev.color : defaultColorFor(asset);
  }
  return { layers: { ...config.layers, [category]: layer } };
}

export function selectColor(config, category, color) {
  const prev = config.layers[category];
  const asset = prev && getAsset(category, prev.assetId);
  if (!asset || !asset.colors || !asset.colors.includes(color)) return config;
  return { layers: { ...config.layers, [category]: { assetId: asset.id, color } } };
}

export function skinColor(config) {
  const layer = config.layers.skin;
  const asset = layer && getAsset('skin', layer.assetId);
  return asset ? asset.swatch : SKIN_TONES[1];
}

function fill(value, skin, color) {
  if (value === '$skin') return skin;
  if (value === '$color') return color;
  return value;
}

// Ordered, ready-to-draw layers with colour tokens resolved. The canvas just maps over this.
export function resolveLayers(config) {
  const cfg = normalizeConfig(config);
  const skin = skinColor(cfg);
  const out = [];
  for (const cat of DRAW_ORDER) {
    const layer = cfg.layers[cat];
    const asset = layer && getAsset(cat, layer.assetId);
    if (!asset) continue;
    if (!asset.shapes.length && !asset.image) continue;
    const color = layer.color || defaultColorFor(asset) || '#000000';
    out.push({
      key: `${cat}:${asset.id}:${color}:${cat === 'body' ? skin : ''}`,
      category: cat,
      image: asset.image || null,
      shapes: asset.shapes.map((s) => ({
        ...s,
        fill: s.fill === undefined ? undefined : fill(s.fill, skin, color),
        stroke: s.stroke === undefined ? undefined : fill(s.stroke, skin, color),
      })),
    });
  }
  return out;
}

export function configsEqual(a, b) {
  const x = normalizeConfig(a).layers;
  const y = normalizeConfig(b).layers;
  return EDITOR_ORDER.every((c) => x[c].assetId === y[c].assetId && (x[c].color || '') === (y[c].color || ''));
}

export function listAssets(category) {
  return MANIFEST[category] || [];
}
