// Pip and the Lighthouse Lamp — scene constants: the logical stage size, the palette,
// the three hotspots and the two inventory objects. Nothing here knows the rules;
// world.js owns the puzzle state and render.js owns the painting.
export const VIEW = { width: 960, height: 600 };

// The stage is drawn at VIEW size and scaled to the window; the floor line splits
// the room from the wall, and the dialogue bar and inventory strip sit below it.
export const FLOOR_Y = 430;
export const DIALOGUE = { x: 24, y: 452, width: 912, height: 62 };
export const INVENTORY = { x: 24, y: 522, width: 912, height: 62, slot: 66 };

// Palette: a stormy dusk outside, warm brass and lamplight inside.
export const PALETTE = {
  wallTop: '#2c3e57',
  wallBottom: '#1d2c40',
  floorTop: '#6b4a2f',
  floorBottom: '#4a3018',
  brass: '#c9a227',
  brassDark: '#8a6d1c',
  glass: '#bcd8e8',
  lampWarm: '#ffd98a',
  lampHot: '#fff3c4',
  dialogue: 'rgba(12, 18, 30, 0.88)',
  dialogueEdge: '#c9a227',
  ink: '#f4ead2',
  inkDim: '#b9ac8d',
  pipCoat: '#f2c230',
  pipScarf: '#c0392b',
  pipSkin: '#f0c8a0',
  pipHair: '#5a3a22',
};

export const PIP = {
  startX: 300,
  floorY: FLOOR_Y,
  width: 54,
  height: 118,
  walkSpeed: 170,
};

// The three hotspots. Each has a hit rectangle, a display name, and the x on the
// floor Pip walks to before using it. The lamp is the puzzle; the logbook remembers;
// the window watches the storm.
export const HOTSPOTS = {
  lamp: { id: 'lamp', name: 'The Great Lamp', x: 560, y: 130, width: 190, height: 300, standX: 655 },
  logbook: { id: 'logbook', name: 'The Logbook', x: 120, y: 335, width: 160, height: 45, standX: 300 },
  window: { id: 'window', name: 'The Round Window', x: 60, y: 70, width: 170, height: 170, standX: 150 },
};

// The two objects Pip carries from the start, shown in the inventory strip.
export const ITEMS = {
  key: { id: 'key', name: 'Brass Key', key: '1', blurb: 'Heavy, warm from your pocket.' },
  matches: { id: 'matches', name: 'Matches', key: '2', blurb: 'One good strike left in the box.' },
};
export const ITEM_ORDER = ['key', 'matches'];
