// The Last Light of Gullrock — a point-and-click adventure.
// Wren, apprentice keeper of Gullrock Lighthouse, must relight the lamp
// before dusk, or the ship Starling will wreck on the rocks.
// Original story, art and names. No network, no libraries.

export const W = 1280;
export const H = 800;
export const SCENE_H = 592; // painted scene area
export const DLG_Y = 592; // dialogue bar top
export const INV_Y = 700; // inventory strip top

export const ITEMS = {
  key: { name: 'Brass Key', blurb: 'A heavy brass key, warm from the drawer.' },
  cloth: { name: 'Lens Cloth', blurb: 'Soft, oil-smelling cloth for polishing glass.' },
  oil: { name: 'Oil Can', blurb: 'A dented can, sloshing with lamp oil.' },
  wick: { name: 'Spare Wick', blurb: 'A fresh cotton wick, still in its paper.' },
  pipe: { name: "Tomas's Pipe", blurb: 'A carved briar pipe. Tomas has missed it for weeks.' },
  flint: { name: 'Flint Striker', blurb: 'Flint and steel. One good spark is all it takes.' },
};

export const OBJECTIVES = [
  { id: 'key', text: 'Find the cellar key in the cottage' },
  { id: 'cellar', text: 'Unlock the cellar door' },
  { id: 'supplies', text: 'Gather oil, a wick and the lost pipe' },
  { id: 'flint', text: 'Trade with Tomas for his flint' },
  { id: 'ready', text: 'Ready the lamp: wick, oil, clean lens' },
  { id: 'light', text: 'Light the lamp and wind the crank' },
];

// Hotspot rectangles live in scene coordinates (1280 x 592).
export const SCENES = {
  lamp: {
    name: 'Lamp Room',
    hotspots: [
      { id: 'lamp', x: 560, y: 150, w: 160, h: 260, label: 'The great lamp' },
      { id: 'lens', x: 520, y: 90, w: 240, h: 90, label: 'The Fresnel lens' },
      { id: 'crank', x: 950, y: 330, w: 130, h: 150, label: 'The winding crank' },
      { id: 'window', x: 90, y: 110, w: 210, h: 240, label: 'The sea window' },
      { id: 'logbook', x: 1060, y: 470, w: 150, h: 90, label: "Keeper's logbook" },
      { id: 'stairs-down', x: 330, y: 430, w: 150, h: 130, label: 'Stairs down', nav: 'cottage' },
    ],
  },
  cottage: {
    name: "Keeper's Cottage",
    hotspots: [
      { id: 'drawer', x: 200, y: 330, w: 170, h: 130, label: 'The desk drawer' },
      { id: 'cloth-hook', x: 800, y: 180, w: 110, h: 130, label: 'Lens cloth on its hook' },
      { id: 'fireplace', x: 920, y: 260, w: 230, h: 250, label: 'The fireplace' },
      { id: 'note', x: 985, y: 190, w: 90, h: 70, label: "A note on the mantel" },
      { id: 'portrait', x: 620, y: 120, w: 130, h: 170, label: 'Portrait of Old Bram' },
      { id: 'cellar-door', x: 40, y: 180, w: 120, h: 330, label: 'Cellar door' },
      { id: 'door-out', x: 1150, y: 200, w: 110, h: 310, label: 'Door to the cliff path', nav: 'garden' },
      { id: 'stairs-up', x: 420, y: 180, w: 130, h: 330, label: 'Stairs to the lamp room', nav: 'lamp' },
    ],
  },
  garden: {
    name: 'Cliff Garden',
    hotspots: [
      { id: 'tomas', x: 820, y: 230, w: 150, h: 260, label: 'Old Tomas' },
      { id: 'boat', x: 120, y: 420, w: 260, h: 120, label: "Tomas's rowboat" },
      { id: 'shed', x: 1050, y: 260, w: 170, h: 230, label: 'The tool shed' },
      { id: 'gulls', x: 420, y: 60, w: 260, h: 120, label: 'Gulls over the bay' },
      { id: 'cliff', x: 560, y: 430, w: 260, h: 120, label: 'The cliff edge' },
      { id: 'path-back', x: 40, y: 450, w: 140, h: 110, label: 'Path back to the cottage', nav: 'cottage' },
    ],
  },
  cellar: {
    name: 'Cellar',
    hotspots: [
      { id: 'oil-barrel', x: 150, y: 280, w: 170, h: 220, label: 'The oil barrel' },
      { id: 'wick-box', x: 420, y: 330, w: 150, h: 130, label: 'Box of spare wicks' },
      { id: 'chest', x: 700, y: 340, w: 200, h: 160, label: 'The old sea chest' },
      { id: 'cobweb', x: 1000, y: 110, w: 170, h: 160, label: 'Cobwebs in the corner' },
      { id: 'stairs-up', x: 1120, y: 240, w: 130, h: 280, label: 'Stairs up to the cottage', nav: 'cottage' },
    ],
  },
};

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
