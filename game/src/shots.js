// The screenshot scenes behind ?shot=start|play|clue|end. Each one sets the real
// world to a state a player can reach — the start of the evening, the housing
// open with the key just used, the logbook open on Maren's page, the lamp lit
// and won — and the frame is then painted by the same renderScene the game
// uses, so every screenshot is a real render of the game's own code.
import { createWorld, stepWorld } from './world.js';

const START_SECONDS = 4;
const PLAY_SECONDS = 9;

/** Advance the world a fixed number of steps so rain and light settle. */
function settle(world, seconds) {
  const steps = Math.round(seconds * 60);
  for (let i = 0; i < steps; i += 1) stepWorld(world, 1 / 60);
}

/**
 * Stage the named scene on a fresh world and return it. Any other name is the start.
 */
export function stageShot(name) {
  const world = createWorld(7);
  if (name === 'play') {
    world.pip.x = 600;
    world.pip.targetX = 600;
    world.housingOpen = true;
    world.logbookRead = true;
    world.selected = 'matches';
    world.dialogue = {
      speaker: 'Pip',
      text: 'The housing stands open. It needs a flame — the matches, Pip.',
    };
    settle(world, PLAY_SECONDS);
    world.moves = 4;
    return world;
  }
  if (name === 'clue') {
    world.logbookRead = true;
    world.logbookOpen = true;
    world.dialogue = {
      speaker: 'Pip',
      text: 'Maren’s handwriting: “Lamp dark at dusk. Key in your pocket. Matches in the box.”',
    };
    settle(world, START_SECONDS);
    world.moves = 2;
    return world;
  }
  if (name === 'end') {
    world.housingOpen = true;
    world.lampLit = true;
    world.won = true;
    world.logbookRead = true;
    world.pip.x = 620;
    world.pip.targetX = 620;
    world.elapsed = 187;
    world.moves = 9;
    world.dialogue = {
      speaker: 'Pip',
      text: 'The wick catches — warm gold spills across the room, and the beam swings out to sea. The light is back!',
    };
    settle(world, 2);
    world.elapsed = 187;
    return world;
  }
  settle(world, START_SECONDS);
  return world;
}
