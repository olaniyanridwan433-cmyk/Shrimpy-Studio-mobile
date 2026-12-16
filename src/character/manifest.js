// Character parts manifest. Pure data, no React: every part is a list of simple SVG shapes
// drawn in a 400x600 viewBox, so adding a part means adding an entry here (or giving it an `image`
// for a transparent PNG layer). Colour tokens: '$skin' = chosen skin tone, '$color' = the part's chosen colour.

export const VIEWBOX = { width: 400, height: 600 };

// Back-to-front draw order.
export const DRAW_ORDER = ['backgrounds', 'body', 'clothing', 'shoes', 'eyes', 'eyebrows', 'mouth', 'hair', 'accessories'];

// Order shown in the editor tabs.
export const EDITOR_ORDER = ['body', 'skin', 'eyes', 'eyebrows', 'mouth', 'hair', 'clothing', 'shoes', 'accessories', 'backgrounds'];

export const CATEGORY_META = {
  body: { label: 'Body', icon: 'body-outline', required: true },
  skin: { label: 'Skin', icon: 'color-fill-outline', required: true },
  eyes: { label: 'Eyes', icon: 'eye-outline', required: true },
  eyebrows: { label: 'Brows', icon: 'remove-outline', required: false },
  mouth: { label: 'Mouth', icon: 'happy-outline', required: true },
  hair: { label: 'Hair', icon: 'cut-outline', required: false },
  clothing: { label: 'Clothes', icon: 'shirt-outline', required: false },
  shoes: { label: 'Shoes', icon: 'footsteps-outline', required: false },
  accessories: { label: 'Extras', icon: 'glasses-outline', required: false },
  backgrounds: { label: 'Scene', icon: 'image-outline', required: false },
};

export const SKIN_TONES = ['#FFE0C7', '#F6C9A4', '#E3A878', '#C98A5B', '#9C6240', '#6B4129', '#FBD5E8', '#CDEBD3', '#CFC2F5'];
const CLOTHES = ['#8B5CF6', '#EC4899', '#FB923C', '#22C55E', '#3B82F6', '#EF4444', '#FACC15', '#111827'];
const HAIR = ['#2B1B17', '#6B3F1D', '#C98A2B', '#F2D16B', '#EF4444', '#EC4899', '#8B5CF6', '#3B82F6', '#E5E7EB'];
const EYE = ['#1F2937', '#5B3A1E', '#2563EB', '#16A34A', '#8B5CF6'];
const BG = ['#EDE9FE', '#FCE7F3', '#DBEAFE', '#DCFCE7', '#FEF3C7', '#1E1B4B'];

const none = { id: 'none', label: 'None', shapes: [] };

const BODY_BASE = (w) => [
  // legs, arms, torso, head (all skin)
  { t: 'rect', x: 200 - w * 0.55, y: 450, w: w * 0.4, h: 100, rx: 18, fill: '$skin' },
  { t: 'rect', x: 200 + w * 0.15, y: 450, w: w * 0.4, h: 100, rx: 18, fill: '$skin' },
  { t: 'rect', x: 200 - w - 34, y: 300, w: 40, h: 140, rx: 20, fill: '$skin' },
  { t: 'rect', x: 200 + w - 6, y: 300, w: 40, h: 140, rx: 20, fill: '$skin' },
  { t: 'rect', x: 200 - w, y: 285, w: w * 2, h: 190, rx: 60, fill: '$skin' },
  { t: 'ellipse', cx: 200, cy: 190, rx: 105, ry: 110, fill: '$skin' },
  { t: 'ellipse', cx: 145, cy: 225, rx: 16, ry: 10, fill: '#FB7185', opacity: 0.35 },
  { t: 'ellipse', cx: 255, cy: 225, rx: 16, ry: 10, fill: '#FB7185', opacity: 0.35 },
];

const EYES_AT = (dx, y) => [200 - dx, 200 + dx].map((x) => ({ x, y }));

export const MANIFEST = {
  body: [
    { id: 'round', label: 'Round', shapes: BODY_BASE(80) },
    { id: 'slim', label: 'Slim', shapes: BODY_BASE(62) },
    { id: 'sturdy', label: 'Sturdy', shapes: BODY_BASE(95) },
  ],
  skin: SKIN_TONES.map((c, i) => ({ id: `tone-${i + 1}`, label: `Tone ${i + 1}`, swatch: c, shapes: [] })),
  eyes: [
    { id: 'round', label: 'Round', colors: EYE, shapes: EYES_AT(40, 185).flatMap(({ x, y }) => [
      { t: 'circle', cx: x, cy: y, r: 20, fill: '#FFFFFF' },
      { t: 'circle', cx: x, cy: y + 2, r: 12, fill: '$color' },
      { t: 'circle', cx: x + 4, cy: y - 3, r: 4, fill: '#FFFFFF' },
    ]) },
    { id: 'happy', label: 'Happy', colors: EYE, shapes: EYES_AT(40, 190).map(({ x, y }) => (
      { t: 'path', d: `M ${x - 18} ${y + 6} Q ${x} ${y - 20} ${x + 18} ${y + 6}`, fill: 'none', stroke: '$color', sw: 7 }
    )) },
    { id: 'sleepy', label: 'Sleepy', colors: EYE, shapes: EYES_AT(40, 190).map(({ x, y }) => (
      { t: 'path', d: `M ${x - 18} ${y - 4} Q ${x} ${y + 18} ${x + 18} ${y - 4}`, fill: 'none', stroke: '$color', sw: 7 }
    )) },
    { id: 'big', label: 'Sparkle', colors: EYE, shapes: EYES_AT(42, 185).flatMap(({ x, y }) => [
      { t: 'ellipse', cx: x, cy: y, rx: 24, ry: 28, fill: '#FFFFFF' },
      { t: 'ellipse', cx: x, cy: y + 3, rx: 16, ry: 20, fill: '$color' },
      { t: 'circle', cx: x + 6, cy: y - 6, r: 6, fill: '#FFFFFF' },
      { t: 'circle', cx: x - 5, cy: y + 8, r: 3, fill: '#FFFFFF' },
    ]) },
  ],
  eyebrows: [
    none,
    { id: 'soft', label: 'Soft', colors: HAIR, shapes: [
      { t: 'path', d: 'M 120 150 Q 142 138 166 148', fill: 'none', stroke: '$color', sw: 7 },
      { t: 'path', d: 'M 234 148 Q 258 138 280 150', fill: 'none', stroke: '$color', sw: 7 },
    ] },
    { id: 'angry', label: 'Bold', colors: HAIR, shapes: [
      { t: 'path', d: 'M 120 140 L 168 156', fill: 'none', stroke: '$color', sw: 9 },
      { t: 'path', d: 'M 232 156 L 280 140', fill: 'none', stroke: '$color', sw: 9 },
    ] },
    { id: 'raised', label: 'Raised', colors: HAIR, shapes: [
      { t: 'path', d: 'M 120 148 Q 142 124 168 140', fill: 'none', stroke: '$color', sw: 7 },
      { t: 'path', d: 'M 232 150 L 280 150', fill: 'none', stroke: '$color', sw: 7 },
    ] },
  ],
  mouth: [
    { id: 'smile', label: 'Smile', colors: ['#9F1239', '#7C2D12', '#BE185D'], shapes: [
      { t: 'path', d: 'M 165 250 Q 200 285 235 250', fill: 'none', stroke: '$color', sw: 7 },
    ] },
    { id: 'grin', label: 'Grin', colors: ['#9F1239', '#7C2D12', '#BE185D'], shapes: [
      { t: 'path', d: 'M 160 245 Q 200 300 240 245 Z', fill: '$color' },
      { t: 'path', d: 'M 170 250 L 230 250 L 226 258 L 174 258 Z', fill: '#FFFFFF' },
    ] },
    { id: 'open', label: 'Wow', colors: ['#9F1239', '#7C2D12', '#BE185D'], shapes: [
      { t: 'ellipse', cx: 200, cy: 262, rx: 20, ry: 24, fill: '$color' },
    ] },
    { id: 'flat', label: 'Calm', colors: ['#9F1239', '#7C2D12', '#BE185D'], shapes: [
      { t: 'path', d: 'M 175 262 L 225 262', fill: 'none', stroke: '$color', sw: 7 },
    ] },
  ],
  hair: [
    none,
    { id: 'short', label: 'Short', colors: HAIR, shapes: [
      { t: 'path', d: 'M 92 170 Q 92 70 200 70 Q 308 70 308 170 Q 270 120 200 118 Q 130 120 92 170 Z', fill: '$color' },
    ] },
    { id: 'long', label: 'Long', colors: HAIR, shapes: [
      { t: 'path', d: 'M 88 200 Q 80 60 200 62 Q 320 60 312 200 L 322 340 L 290 340 L 290 170 Q 250 120 200 118 Q 150 120 110 170 L 110 340 L 78 340 Z', fill: '$color' },
    ] },
    { id: 'puffs', label: 'Puffs', colors: HAIR, shapes: [
      { t: 'circle', cx: 105, cy: 85, r: 48, fill: '$color' },
      { t: 'circle', cx: 295, cy: 85, r: 48, fill: '$color' },
      { t: 'path', d: 'M 96 165 Q 100 85 200 82 Q 300 85 304 165 Q 262 124 200 122 Q 138 124 96 165 Z', fill: '$color' },
    ] },
    { id: 'spiky', label: 'Spiky', colors: HAIR, shapes: [
      { t: 'path', d: 'M 94 170 L 104 70 L 140 118 L 168 46 L 200 112 L 232 46 L 260 118 L 296 70 L 306 170 Q 262 124 200 122 Q 138 124 94 170 Z', fill: '$color' },
    ] },
  ],
  clothing: [
    none,
    { id: 'tee', label: 'T-shirt', colors: CLOTHES, shapes: [
      { t: 'rect', x: 118, y: 295, w: 164, h: 150, rx: 40, fill: '$color' },
      { t: 'rect', x: 86, y: 296, w: 50, h: 70, rx: 22, fill: '$color' },
      { t: 'rect', x: 264, y: 296, w: 50, h: 70, rx: 22, fill: '$color' },
    ] },
    { id: 'hoodie', label: 'Hoodie', colors: CLOTHES, shapes: [
      { t: 'rect', x: 112, y: 292, w: 176, h: 175, rx: 46, fill: '$color' },
      { t: 'rect', x: 76, y: 298, w: 56, h: 130, rx: 26, fill: '$color' },
      { t: 'rect', x: 268, y: 298, w: 56, h: 130, rx: 26, fill: '$color' },
      { t: 'path', d: 'M 165 292 Q 200 330 235 292', fill: 'none', stroke: '#FFFFFF', sw: 5, opacity: 0.6 },
    ] },
    { id: 'dress', label: 'Dress', colors: CLOTHES, shapes: [
      { t: 'path', d: 'M 125 295 L 275 295 L 322 470 L 78 470 Z', fill: '$color' },
    ] },
    { id: 'overalls', label: 'Overalls', colors: CLOTHES, shapes: [
      { t: 'rect', x: 124, y: 380, w: 152, h: 100, rx: 24, fill: '$color' },
      { t: 'rect', x: 140, y: 296, w: 20, h: 90, rx: 8, fill: '$color' },
      { t: 'rect', x: 240, y: 296, w: 20, h: 90, rx: 8, fill: '$color' },
    ] },
  ],
  shoes: [
    none,
    { id: 'sneakers', label: 'Sneakers', colors: CLOTHES, shapes: [
      { t: 'rect', x: 124, y: 538, w: 70, h: 32, rx: 14, fill: '$color' },
      { t: 'rect', x: 206, y: 538, w: 70, h: 32, rx: 14, fill: '$color' },
    ] },
    { id: 'boots', label: 'Boots', colors: CLOTHES, shapes: [
      { t: 'rect', x: 126, y: 510, w: 66, h: 62, rx: 14, fill: '$color' },
      { t: 'rect', x: 208, y: 510, w: 66, h: 62, rx: 14, fill: '$color' },
    ] },
  ],
  accessories: [
    none,
    { id: 'glasses', label: 'Glasses', colors: ['#111827', '#EC4899', '#3B82F6', '#FACC15'], shapes: [
      { t: 'circle', cx: 160, cy: 187, r: 30, fill: 'none', stroke: '$color', sw: 6 },
      { t: 'circle', cx: 240, cy: 187, r: 30, fill: 'none', stroke: '$color', sw: 6 },
      { t: 'path', d: 'M 190 187 L 210 187', fill: 'none', stroke: '$color', sw: 6 },
    ] },
    { id: 'crown', label: 'Crown', colors: ['#FACC15', '#E5E7EB', '#FB923C'], shapes: [
      { t: 'path', d: 'M 140 92 L 148 38 L 175 70 L 200 28 L 225 70 L 252 38 L 260 92 Z', fill: '$color' },
    ] },
    { id: 'bow', label: 'Bow', colors: ['#EC4899', '#8B5CF6', '#EF4444', '#3B82F6'], shapes: [
      { t: 'path', d: 'M 270 98 L 322 68 L 322 128 Z', fill: '$color' },
      { t: 'path', d: 'M 270 98 L 218 68 L 218 128 Z', fill: '$color' },
      { t: 'circle', cx: 270, cy: 98, r: 11, fill: '$color', stroke: '#FFFFFF', sw: 3 },
    ] },
    { id: 'scarf', label: 'Scarf', colors: CLOTHES, shapes: [
      { t: 'rect', x: 130, y: 280, w: 140, h: 30, rx: 14, fill: '$color' },
      { t: 'rect', x: 232, y: 296, w: 28, h: 80, rx: 12, fill: '$color' },
    ] },
  ],
  backgrounds: [
    { id: 'plain', label: 'Plain', colors: BG, shapes: [{ t: 'rect', x: 0, y: 0, w: 400, h: 600, rx: 0, fill: '$color' }] },
    { id: 'dots', label: 'Dots', colors: BG, shapes: [
      { t: 'rect', x: 0, y: 0, w: 400, h: 600, rx: 0, fill: '$color' },
      ...[[60, 80], [330, 120], [90, 400], [320, 460], [200, 40], [50, 250], [350, 300]].map(([cx, cy]) => (
        { t: 'circle', cx, cy, r: 18, fill: '#FFFFFF', opacity: 0.5 })),
    ] },
    { id: 'hills', label: 'Hills', colors: BG, shapes: [
      { t: 'rect', x: 0, y: 0, w: 400, h: 600, rx: 0, fill: '$color' },
      { t: 'path', d: 'M 0 470 Q 120 400 220 470 T 400 450 L 400 600 L 0 600 Z', fill: '#FFFFFF', opacity: 0.55 },
    ] },
    { id: 'sunset', label: 'Sunset', colors: ['#FDBA74', '#C4B5FD', '#F9A8D4'], shapes: [
      { t: 'rect', x: 0, y: 0, w: 400, h: 600, rx: 0, fill: '$color' },
      { t: 'circle', cx: 200, cy: 470, r: 130, fill: '#FFFFFF', opacity: 0.35 },
    ] },
  ],
};

export function getAsset(category, assetId) {
  const list = MANIFEST[category];
  if (!list) return null;
  return list.find((a) => a.id === assetId) || null;
}

export function defaultColorFor(asset) {
  return asset && asset.colors && asset.colors.length ? asset.colors[0] : undefined;
}
