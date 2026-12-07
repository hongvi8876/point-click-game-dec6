// Pip and the Lighthouse Lamp — the puzzle state and its rules. One room, one
// evening, one job: relight the great lamp before the ships come in. The keeper,
// old Maren, is away; her logbook remembers what Pip does, and Pip's own lines
// change as the evening goes on, so the room answers back differently after
// each step instead of repeating itself.
import { HOTSPOTS, ITEMS, PIP, VIEW } from './config.js';
import { makeWeather } from './random.js';

export const EVENT_NONE = 0;
export const EVENT_UNLOCKED = 1;
export const EVENT_LIT = 2;
export const EVENT_WON = 4;

const STEP = 1 / 60;

/** Pip's lines, chosen by what the room remembers. */
export function lampLine(state) {
  if (state.lampLit) return 'The beam sweeps out over the waves. Maren would be proud.';
  if (state.housingOpen) return 'The housing stands open. It needs a flame — the matches, Pip.';
  if (state.selected === 'key') return 'The key turns. The housing clicks open.';
  return 'Cold and dark, and the housing is locked tight. The brass key should fit.';
}

export function logbookLine(state) {
  if (state.lampLit) return 'Maren’s last line was “keep the light”. Tonight, I kept it.';
  if (state.housingOpen) return '“When the housing sticks, oil the hinge — never force it.” Noted, Maren.';
  return 'Maren’s handwriting: “Lamp dark at dusk. Key in your pocket. Matches in the box.”';
}

export function windowLine(state) {
  if (state.lampLit) return 'The storm is breaking. Out there, a ship turns toward the light.';
  return 'Rain hammers the glass. Somewhere out there, ships are looking for us.';
}

export function pipLine(state) {
  if (state.lampLit) return 'I did it. I really did it. The light is back!';
  if (state.housingOpen) return 'One flame. That is all it takes. Steady hands, Pip.';
  if (state.logbookRead) return 'Maren wrote it all down. Key, matches, lamp. In that order.';
  return 'Keeper for one night. Lamp, logbook, window — and me. Let’s begin.';
}

/** The logbook page, rewritten as Pip learns: it remembers the evening. */
export function logbookPage(state) {
  const lines = [
    '— Maren’s Log, 6 December —',
    '“Lamp dark at dusk. The housing locks with the brass key.”',
    '“One box of matches by the door. Strike once, strike true.”',
  ];
  if (state.logbookRead && !state.housingOpen) {
    lines.push('Pip’s note: “Read it twice. Key first, then flame.”');
  }
  if (state.housingOpen) {
    lines.push('Pip’s note: “Housing open. The wick is dry and waiting.”');
  }
  if (state.lampLit) {
    lines.push('Pip’s note: “Lit at dusk. The light is back. Maren, I kept it.”');
  }
  return lines;
}

export function createWorld(seed = 7) {
  return {
    seed,
    weather: makeWeather(seed, 70),
    housingOpen: false,
    lampLit: false,
    logbookRead: false,
    windowLooked: false,
    logbookOpen: false,
    won: false,
    moves: 0,
    elapsed: 0,
    beamAngle: -0.6,
    selected: null,
    pending: null,
    dialogue: {
      speaker: 'Pip',
      text: 'Maren is away, and the lamp has gone dark. Key in my pocket, matches in the box — I can do this.',
    },
    pip: { x: PIP.startX, targetX: PIP.startX, walking: false, facing: 1, bob: 0 },
  };
}

export function resetWorld(world) {
  const fresh = createWorld(world.seed);
  Object.assign(world, fresh);
}

/** Pick up (or put down) an inventory object. */
export function selectItem(world, id) {
  if (world.won) return;
  world.selected = world.selected === id ? null : id;
  const item = ITEMS[id];
  world.dialogue = {
    speaker: 'Pip',
    text: world.selected === null ? 'Put away.' : `${item.name} in hand. ${item.blurb}`,
  };
}

/** What the cursor should promise when it rests on a hotspot. */
export function hotspotVerb(world, id) {
  if (id === 'lamp') {
    if (world.lampLit) return 'Admire the lamp';
    if (world.housingOpen) return world.selected === 'matches' ? 'Light the lamp' : 'Light the lamp (needs matches)';
    return world.selected === 'key' ? 'Unlock the housing' : 'The great lamp (locked)';
  }
  if (id === 'logbook') return 'Read the logbook';
  if (id === 'window') return 'Look outside';
  return id;
}

/** Click a hotspot: Pip walks to it, and the use happens when he arrives. */
export function clickHotspot(world, id) {
  if (world.won || world.logbookOpen) return EVENT_NONE;
  const spot = HOTSPOTS[id];
  if (!spot) return EVENT_NONE;
  world.pending = id;
  world.pip.targetX = spot.standX;
  world.pip.walking = true;
  world.moves += 1;
  return EVENT_NONE;
}

/** Click Pip himself: he talks, and what he says depends on the evening so far. */
export function clickPip(world) {
  if (world.won || world.logbookOpen) return EVENT_NONE;
  world.dialogue = { speaker: 'Pip', text: pipLine(world) };
  world.moves += 1;
  return EVENT_NONE;
}

function useLamp(world) {
  if (world.lampLit) {
    world.dialogue = { speaker: 'Pip', text: lampLine(world) };
    return EVENT_NONE;
  }
  if (!world.housingOpen) {
    if (world.selected === 'key') {
      world.housingOpen = true;
      world.selected = null;
      world.dialogue = { speaker: 'Pip', text: 'The key turns. The housing clicks open — the wick is dry and waiting.' };
      return EVENT_UNLOCKED;
    }
    world.dialogue = { speaker: 'Pip', text: lampLine(world) };
    return EVENT_NONE;
  }
  if (world.selected === 'matches') {
    world.lampLit = true;
    world.won = true;
    world.selected = null;
    world.dialogue = {
      speaker: 'Pip',
      text: 'The wick catches — warm gold spills across the room, and the beam swings out to sea. The light is back!',
    };
    return EVENT_LIT | EVENT_WON;
  }
  world.dialogue = { speaker: 'Pip', text: lampLine(world) };
  return EVENT_NONE;
}

function useLogbook(world) {
  world.logbookRead = true;
  world.logbookOpen = true;
  world.dialogue = { speaker: 'Pip', text: logbookLine(world) };
  return EVENT_NONE;
}

function useWindow(world) {
  world.windowLooked = true;
  world.dialogue = { speaker: 'Pip', text: windowLine(world) };
  return EVENT_NONE;
}

/** The use that fires when Pip reaches the hotspot he was sent to. */
export function arriveAndUse(world, id) {
  if (id === 'lamp') return useLamp(world);
  if (id === 'logbook') return useLogbook(world);
  if (id === 'window') return useWindow(world);
  return EVENT_NONE;
}

/** One fixed step: walk Pip, swing the beam, let the rain fall. */
export function stepWorld(world, dt = STEP) {
  world.elapsed += dt;
  const pip = world.pip;
  if (pip.walking) {
    const distance = pip.targetX - pip.x;
    const stride = PIP.walkSpeed * dt;
    if (Math.abs(distance) <= stride) {
      pip.x = pip.targetX;
      pip.walking = false;
      pip.bob = 0;
      if (world.pending) {
        const id = world.pending;
        world.pending = null;
        return arriveAndUse(world, id);
      }
    } else {
      pip.x += Math.sign(distance) * stride;
      pip.facing = Math.sign(distance);
      pip.bob += dt * 12;
    }
  }
  if (world.lampLit) world.beamAngle += dt * 0.5;
  for (const drop of world.weather) {
    drop.y += drop.speed * dt;
    drop.x += drop.drift * dt;
    if (drop.y > VIEW.height) {
      drop.y = -20;
      drop.x = Math.random() * VIEW.width;
    }
  }
  return EVENT_NONE;
}
