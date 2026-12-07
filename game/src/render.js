// Pip and the Lighthouse Lamp — the painting. Every pixel is drawn here with
// canvas gradients and shapes, no image files: a stormy dusk outside the round
// window, warm brass inside, and Pip in his yellow coat, readable by silhouette.
import { DIALOGUE, FLOOR_Y, HOTSPOTS, INVENTORY, ITEMS, ITEM_ORDER, PALETTE, PIP, VIEW } from './config.js';
import { logbookPage } from './world.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function star(ctx, x, y, r, time) {
  const twinkle = 0.6 + 0.4 * Math.sin(time * 3 + x);
  ctx.save();
  ctx.globalAlpha = twinkle;
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const angle = (i * Math.PI) / 4;
    const radius = i % 2 === 0 ? r : r * 0.35;
    const px = x + Math.cos(angle) * radius;
    const py = y + Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawWallAndFloor(ctx, world) {
  const wall = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
  wall.addColorStop(0, PALETTE.wallTop);
  wall.addColorStop(1, PALETTE.wallBottom);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW.width, FLOOR_Y);
  // Wainscot line and a framed chart of the coast.
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(0, FLOOR_Y - 8, VIEW.width, 8);
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(790, 60, 130, 96);
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(798, 68, 114, 80);
  ctx.strokeStyle = '#7a9bb5';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(806, 140);
  ctx.bezierCurveTo(830, 110, 860, 128, 880, 100);
  ctx.bezierCurveTo(890, 88, 900, 96, 904, 84);
  ctx.stroke();
  ctx.fillStyle = '#7a9bb5';
  ctx.font = 'italic 11px Georgia, serif';
  ctx.fillText('the coast', 822, 142);

  const floor = ctx.createLinearGradient(0, FLOOR_Y, 0, VIEW.height);
  floor.addColorStop(0, PALETTE.floorTop);
  floor.addColorStop(1, PALETTE.floorBottom);
  ctx.fillStyle = floor;
  ctx.fillRect(0, FLOOR_Y, VIEW.width, VIEW.height - FLOOR_Y);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let y = FLOOR_Y + 26; y < VIEW.height; y += 26) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW.width, y);
    ctx.stroke();
  }
  // A round braided rug under the lamp.
  ctx.fillStyle = '#8e3b2f';
  ctx.beginPath();
  ctx.ellipse(655, 448, 150, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e8dcc0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(655, 448, 128, 17, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function drawWindow(ctx, world) {
  const cx = 145;
  const cy = 155;
  const r = 82;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  const sky = ctx.createLinearGradient(0, cy - r, 0, cy + r);
  sky.addColorStop(0, world.lampLit ? '#e8a34c' : '#3d5a78');
  sky.addColorStop(0.6, world.lampLit ? '#f2c078' : '#22384f');
  sky.addColorStop(1, '#16283c');
  ctx.fillStyle = sky;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  // A low moon, and the sea with white-capped waves.
  ctx.fillStyle = world.lampLit ? '#fff3c4' : '#dfe9f2';
  ctx.beginPath();
  ctx.arc(cx + 44, cy - 46, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1d3a52';
  ctx.fillRect(cx - r, cy + 26, r * 2, r - 26);
  ctx.strokeStyle = 'rgba(230,240,250,0.7)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i += 1) {
    const wy = cy + 38 + i * 16;
    ctx.beginPath();
    for (let x = cx - r; x <= cx + r; x += 8) {
      const wave = Math.sin((x + world.elapsed * 30 + i * 40) * 0.06) * 4;
      if (x === cx - r) ctx.moveTo(x, wy + wave);
      else ctx.lineTo(x, wy + wave);
    }
    ctx.stroke();
  }
  // Rain on the glass.
  ctx.strokeStyle = 'rgba(220,235,250,0.45)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (const drop of world.weather) {
    if (drop.x < cx - r || drop.x > cx + r || drop.y < cy - r || drop.y > cy + r) continue;
    ctx.moveTo(drop.x, drop.y);
    ctx.lineTo(drop.x + 2, drop.y + drop.length * 0.6);
  }
  ctx.stroke();
  ctx.restore();
  // Brass ring and crossbars.
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cx - r, cy);
  ctx.lineTo(cx + r, cy);
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx, cy + r);
  ctx.stroke();
}

function drawDesk(ctx, world) {
  // The keeper's desk, left of the lamp, with the logbook open on it.
  ctx.fillStyle = '#5a3d22';
  ctx.fillRect(96, 372, 170, 14);
  ctx.fillRect(106, 386, 12, 44);
  ctx.fillRect(244, 386, 12, 44);
  // The open logbook: two cream pages, gold clasp.
  ctx.fillStyle = '#efe3c2';
  ctx.beginPath();
  ctx.moveTo(130, 356);
  ctx.quadraticCurveTo(165, 344, 200, 356);
  ctx.quadraticCurveTo(235, 344, 268, 356);
  ctx.lineTo(268, 372);
  ctx.quadraticCurveTo(235, 362, 200, 372);
  ctx.quadraticCurveTo(165, 362, 130, 372);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8a7a55';
  ctx.lineWidth = 1;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(140, 360 + i * 4);
    ctx.lineTo(192, 360 + i * 4);
    ctx.moveTo(208, 360 + i * 4);
    ctx.lineTo(258, 360 + i * 4);
    ctx.stroke();
  }
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(200, 352);
  ctx.lineTo(200, 374);
  ctx.stroke();
  // Ink pot and a stub of candle.
  ctx.fillStyle = '#22242e';
  ctx.beginPath();
  ctx.arc(282, 364, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f4ead2';
  ctx.fillRect(88, 352, 8, 20);
  ctx.fillStyle = '#ffb347';
  ctx.beginPath();
  ctx.arc(92, 348, 4 + Math.sin(world.elapsed * 6) * 1, 0, Math.PI * 2);
  ctx.fill();
}

function drawLamp(ctx, world) {
  const cx = 655;
  const baseY = 430;
  // The beam, when lit: a warm wedge that swings out to sea.
  if (world.lampLit) {
    ctx.save();
    ctx.translate(cx, 268);
    ctx.rotate(Math.sin(world.beamAngle) * 0.5 - 0.4);
    const beam = ctx.createLinearGradient(0, 0, -560, 0);
    beam.addColorStop(0, 'rgba(255, 220, 130, 0.55)');
    beam.addColorStop(1, 'rgba(255, 220, 130, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(-560, -90);
    ctx.lineTo(-560, 90);
    ctx.lineTo(0, 8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    const glow = ctx.createRadialGradient(cx, 268, 10, cx, 268, 190);
    glow.addColorStop(0, 'rgba(255, 214, 120, 0.5)');
    glow.addColorStop(1, 'rgba(255, 214, 120, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 190, 78, 380, 380);
  }
  // Brass pedestal.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(cx - 70, baseY - 14, 140, 14);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(cx - 46, 330, 92, 88);
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(cx - 54, 322, 108, 10);
  // The glass dome: dark until lit, then warm gold.
  const dome = ctx.createLinearGradient(cx - 60, 180, cx + 60, 330);
  if (world.lampLit) {
    dome.addColorStop(0, PALETTE.lampHot);
    dome.addColorStop(1, PALETTE.lampWarm);
  } else {
    dome.addColorStop(0, '#9fb8c8');
    dome.addColorStop(1, '#5d7d90');
  }
  ctx.fillStyle = dome;
  ctx.beginPath();
  ctx.moveTo(cx - 62, 330);
  ctx.quadraticCurveTo(cx - 66, 210, cx, 178);
  ctx.quadraticCurveTo(cx + 66, 210, cx + 62, 330);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 4;
  ctx.stroke();
  // The wick and flame inside.
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(cx - 4, 300, 8, 30);
  if (world.lampLit) {
    ctx.fillStyle = '#ffdf6b';
    ctx.beginPath();
    ctx.moveTo(cx, 258);
    ctx.quadraticCurveTo(cx + 14, 282, cx, 300);
    ctx.quadraticCurveTo(cx - 14, 282, cx, 258);
    ctx.fill();
  }
  // The housing door: shut, then swung open on its hinge.
  ctx.fillStyle = world.housingOpen ? '#a8871f' : PALETTE.brass;
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 3;
  if (world.housingOpen) {
    // Swung open on its hinge: a brass panel standing just right of the dome.
    ctx.save();
    ctx.translate(cx + 66, 330);
    ctx.rotate(-0.12);
    ctx.fillRect(0, -118, 14, 118);
    ctx.strokeRect(0, -118, 14, 118);
    ctx.restore();
  } else {
    ctx.fillRect(cx - 62, 210, 16, 120);
    ctx.strokeRect(cx - 62, 210, 16, 120);
    ctx.beginPath();
    ctx.arc(cx - 54, 268, 6, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fill();
  }
  // A brass cap and finial on top.
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(cx - 30, 168, 60, 12);
  ctx.beginPath();
  ctx.arc(cx, 164, 8, 0, Math.PI * 2);
  ctx.fill();
}

function drawPip(ctx, world) {
  const pip = world.pip;
  const bob = pip.walking ? Math.abs(Math.sin(pip.bob)) * 4 : Math.sin(world.elapsed * 2) * 1.5;
  const x = pip.x;
  const feetY = FLOOR_Y + 14 - bob;
  const groundY = FLOOR_Y + 14;
  // Soft shadow on the floorboards.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(x, groundY + 2, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.translate(x, feetY);
  ctx.scale(pip.facing, 1);
  // Boots, yellow coat, red scarf, head with brown hair.
  ctx.fillStyle = '#4a3018';
  ctx.fillRect(-14, -16, 12, 16);
  ctx.fillRect(4, -16, 12, 16);
  ctx.fillStyle = PALETTE.pipCoat;
  ctx.beginPath();
  ctx.moveTo(-22, -14);
  ctx.quadraticCurveTo(-26, -64, -12, -72);
  ctx.lineTo(12, -72);
  ctx.quadraticCurveTo(26, -64, 22, -14);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.pipScarf;
  ctx.fillRect(-14, -76, 28, 10);
  ctx.fillRect(10, -76, 8, 24);
  ctx.fillStyle = PALETTE.pipSkin;
  ctx.beginPath();
  ctx.arc(0, -92, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.pipHair;
  ctx.beginPath();
  ctx.arc(0, -96, 16, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-16, -98, 6, 12);
  // A small brass lamp-badge on the coat, and a smile.
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(-8, -48, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#22242e';
  ctx.beginPath();
  ctx.arc(6, -92, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#22242e';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(2, -86, 5, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.restore();
}

function drawHotspotGlints(ctx, world, hoverId) {
  const time = world.elapsed;
  const glints = {
    lamp: { x: 655, y: 150 },
    logbook: { x: 200, y: 330 },
    window: { x: 145, y: 60 },
  };
  for (const [id, point] of Object.entries(glints)) {
    star(ctx, point.x, point.y, id === hoverId ? 12 : 8, time);
  }
  if (hoverId) {
    const spot = HOTSPOTS[hoverId];
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 233, 168, 0.9)';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    ctx.lineDashOffset = -time * 20;
    roundRect(ctx, spot.x - 6, spot.y - 6, spot.width + 12, spot.height + 12, 14);
    ctx.stroke();
    ctx.restore();
  }
}

function drawKeyIcon(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(-0.6);
  ctx.strokeStyle = PALETTE.brass;
  ctx.fillStyle = PALETTE.brass;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillRect(7, -2, 22, 4);
  ctx.fillRect(22, -2, 4, 10);
  ctx.fillRect(29, -2, 4, 8);
  ctx.restore();
}

function drawMatchesIcon(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#a33327';
  roundRect(ctx, -18, -12, 36, 24, 4);
  ctx.fill();
  ctx.fillStyle = '#f4ead2';
  ctx.fillRect(-18, -12, 36, 7);
  ctx.fillStyle = '#22242e';
  ctx.font = 'bold 9px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('MATCHES', 0, 8);
  ctx.restore();
}

function drawInventory(ctx, world) {
  ctx.fillStyle = 'rgba(12, 18, 30, 0.88)';
  roundRect(ctx, INVENTORY.x, INVENTORY.y, INVENTORY.width, INVENTORY.height, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.dialogueEdge;
  ctx.lineWidth = 1.5;
  roundRect(ctx, INVENTORY.x, INVENTORY.y, INVENTORY.width, INVENTORY.height, 10);
  ctx.stroke();
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = '11px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('POCKET', INVENTORY.x + 14, INVENTORY.y + 24);
  ITEM_ORDER.forEach((id, index) => {
    const slotX = INVENTORY.x + 96 + index * (INVENTORY.slot + 14);
    const slotY = INVENTORY.y + 8;
    const selected = world.selected === id;
    ctx.fillStyle = selected ? 'rgba(201, 162, 39, 0.35)' : 'rgba(255,255,255,0.07)';
    roundRect(ctx, slotX, slotY, INVENTORY.slot, 46, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffd98a' : 'rgba(244,234,210,0.4)';
    ctx.lineWidth = selected ? 2.5 : 1.5;
    roundRect(ctx, slotX, slotY, INVENTORY.slot, 46, 8);
    ctx.stroke();
    if (id === 'key') drawKeyIcon(ctx, slotX + 33, slotY + 17, 0.75);
    else drawMatchesIcon(ctx, slotX + 33, slotY + 17, 0.75);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '10px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(ITEMS[id].name, slotX + INVENTORY.slot / 2, slotY + 41);
  });
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = 'italic 12px Georgia, serif';
  ctx.textAlign = 'right';
  const hint = world.won
    ? 'The light is back.'
    : world.selected
      ? `${ITEMS[world.selected].name} in hand — click the lamp to use it.`
      : 'Click an object to hold it, then click the lamp.';
  ctx.fillText(hint, INVENTORY.x + INVENTORY.width - 14, INVENTORY.y + 38);
}

function drawDialogue(ctx, world) {
  ctx.fillStyle = PALETTE.dialogue;
  roundRect(ctx, DIALOGUE.x, DIALOGUE.y, DIALOGUE.width, DIALOGUE.height, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.dialogueEdge;
  ctx.lineWidth = 1.5;
  roundRect(ctx, DIALOGUE.x, DIALOGUE.y, DIALOGUE.width, DIALOGUE.height, 10);
  ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(world.dialogue.speaker, DIALOGUE.x + 16, DIALOGUE.y + 22);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '15px Georgia, serif';
  wrapText(ctx, world.dialogue.text, DIALOGUE.x + 16, DIALOGUE.y + 44, DIALOGUE.width - 32, 19);
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let lineY = y;
  for (const word of words) {
    const trial = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(trial).width > maxWidth && line !== '') {
      ctx.fillText(line, x, lineY);
      line = word;
      lineY += lineHeight;
    } else {
      line = trial;
    }
  }
  ctx.fillText(line, x, lineY);
}

function drawLogbookOverlay(ctx, world) {
  ctx.fillStyle = 'rgba(8, 12, 22, 0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#efe3c2';
  roundRect(ctx, 230, 90, 500, 330, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  roundRect(ctx, 230, 90, 500, 330, 12);
  ctx.stroke();
  ctx.fillStyle = '#3a2c1c';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('The Keeper’s Logbook', 480, 128);
  ctx.font = '15px Georgia, serif';
  ctx.textAlign = 'left';
  let y = 164;
  for (const line of logbookPage(world)) {
    wrapText(ctx, line, 262, y, 436, 22);
    y += line.startsWith('Pip') ? 44 : 30;
    if (line.startsWith('—')) y += 8;
  }
  ctx.fillStyle = '#8a7a55';
  ctx.font = 'italic 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Click anywhere to close the book.', 480, 396);
}

function drawWinBanner(ctx, world) {
  ctx.fillStyle = 'rgba(8, 12, 22, 0.45)';
  ctx.fillRect(0, 0, VIEW.width, 150);
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('The light is back!', VIEW.width / 2, 62);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '16px Georgia, serif';
  const minutes = Math.floor(world.elapsed / 60);
  const seconds = Math.floor(world.elapsed % 60);
  const time = `${minutes}:${String(seconds).padStart(2, '0')}`;
  ctx.fillText(`Pip relit the lamp in ${time}, after ${world.moves} moves.`, VIEW.width / 2, 96);
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = 'italic 14px Georgia, serif';
  ctx.fillText('Press R to play again.', VIEW.width / 2, 122);
}

function drawHeader(ctx, world) {
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Pip and the Lighthouse Lamp', 24, 34);
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'right';
  const minutes = Math.floor(world.elapsed / 60);
  const seconds = Math.floor(world.elapsed % 60);
  ctx.fillText(`evening ${minutes}:${String(seconds).padStart(2, '0')}  ·  ${world.moves} moves`, VIEW.width - 24, 34);
}

/** Paint one frame of the room. `hoverId` is the hotspot under the cursor, if any. */
export function renderScene(ctx, world, hoverId = null) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  drawWallAndFloor(ctx, world);
  drawWindow(ctx, world);
  drawDesk(ctx, world);
  drawLamp(ctx, world);
  drawPip(ctx, world);
  drawHotspotGlints(ctx, world, hoverId);
  drawHeader(ctx, world);
  drawDialogue(ctx, world);
  drawInventory(ctx, world);
  if (world.logbookOpen) drawLogbookOverlay(ctx, world);
  if (world.won) drawWinBanner(ctx, world);
}

export { drawKeyIcon, drawMatchesIcon };
