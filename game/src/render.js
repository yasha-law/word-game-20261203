import { COLORS as C, FIELD, FONT } from './config.js';
export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_LADDER_COMPLETE = 'ladder-complete';
export const SCREEN_GAME_OVER = 'game-over';

const KEYS = [
  { letters: 'qwertyuiop', y: 672, x: 250 },
  { letters: 'asdfghjkl', y: 706, x: 292 },
  { letters: 'zxcvbnm', y: 740, x: 375 }
];
const keyRects = [];
function rounded(ctx, x, y, w, h, r, fill, stroke) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(); }
}
export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  function resize() {
    const ratio = window.devicePixelRatio || 1; canvas.width = Math.round(innerWidth * ratio); canvas.height = Math.round(innerHeight * ratio);
    view.scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    view.x = (canvas.width - FIELD.width * view.scale) / 2; view.y = (canvas.height - FIELD.height * view.scale) / 2;
  }
  function text(value, x, y, size, color = C.ink, align = 'left', weight = 500) {
    ctx.font = `${weight} ${size}px ${FONT}`; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(value, x, y);
  }
  function background() {
    ctx.fillStyle = C.deep; ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = C.paper; ctx.fillRect(18, 18, 1244, 764);
    ctx.strokeStyle = '#dfd5bf'; ctx.lineWidth = 1; ctx.strokeRect(30, 30, 1220, 740);
    ctx.fillStyle = C.teal; ctx.fillRect(30, 30, 7, 740);
  }
  function badge(label, x, y, w, color = C.teal) {
    rounded(ctx, x, y, w, 30, 15, color); text(label, x + w / 2, y + 15, 12, C.white, 'center', 750);
  }
  function button(label, x, y, w, h, kind = 'dark', id = label) {
    const fill = kind === 'bright' ? C.amber : kind === 'soft' ? '#e6dfcf' : C.teal;
    rounded(ctx, x, y, w, h, 13, fill); text(label, x + w / 2, y + h / 2, 16, kind === 'soft' ? C.ink : C.white, 'center', 750);
    return { id, x, y, w, h };
  }
  function header(world, label = 'RUNG RUSH') {
    text(label, 70, 67, 16, C.teal, 'left', 850);
    text('WORD LADDER / 01', 1210, 67, 13, C.muted, 'right', 700);
    ctx.strokeStyle = '#d8cfbd'; ctx.beginPath(); ctx.moveTo(68, 96); ctx.lineTo(1210, 96); ctx.stroke();
  }
  function title(world, best) {
    header(world);
    badge('A 60-SECOND WORD RACE', 70, 126, 215, C.coral);
    text('Rung', 70, 226, 92, C.ink, 'left', 850); text('Rush', 70, 310, 92, C.teal, 'left', 850);
    text('Build a bridge, one letter at a time.', 76, 365, 22, C.muted, 'left', 500);
    rounded(ctx, 70, 425, 525, 165, 22, C.cream, '#e3dac8');
    text('YOUR FIRST CLIMB', 98, 450, 13, C.muted, 'left', 800);
    wordTile(world.state.ladders[0]?.start || 'COLD', 100, 500, C.ink, C.white, 44);
    text('→', 248, 500, 30, C.amber, 'center', 800);
    wordTile(world.state.ladders[0]?.target || 'WARM', 285, 500, C.teal, C.white, 44);
    text('Same length. Change exactly one letter per rung.', 100, 565, 16, C.ink, 'left', 550);
    text('VALID WORDS ONLY', 690, 158, 14, C.coral, 'left', 800);
    const startWord = world.state.ladders[0]?.start.toUpperCase() || 'COLD';
    const targetWord = world.state.ladders[0]?.target.toUpperCase() || 'WARM';
    const steps = [[startWord, 'START WORD'], ['_ _ _ _', 'Change one letter'], ['_ _ _ _', 'Use a real word'], [targetWord, 'TARGET WORD']];
    steps.forEach((item, i) => {
      const y = 203 + i * 75;
      ctx.fillStyle = i === 3 ? C.amber : C.teal; ctx.beginPath(); ctx.arc(713, y, 20, 0, Math.PI * 2); ctx.fill();
      text(String(i + 1), 713, y, 14, C.white, 'center', 800);
      if (i < steps.length - 1) { ctx.strokeStyle = '#b9c6bd'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(713, y + 20); ctx.lineTo(713, y + 55); ctx.stroke(); }
      text(item[0], 760, y - 4, 21, C.ink, 'left', 800); text(item[1], 885, y - 3, 15, C.muted, 'left', 500);
    });
    rounded(ctx, 70, 620, 1140, 88, 18, '#e9e3d5');
    text('HOW TO PLAY', 96, 646, 13, C.teal, 'left', 850);
    text('Type a real 4-letter word · Enter climbs · H reveals the next rung for −50 · 3 ladders, 60 seconds each', 96, 674, 16, C.ink, 'left', 600);
    text('Enter climb · Backspace erase · H hint · P pause · M sound · R restart · Shift+H/M/P/R types those letters', 96, 697, 14, C.muted, 'left', 500);
    const startButton = button('START CLIMB  →', 930, 718, 250, 48, 'bright', 'start');
    text(`BEST ${best}`, 70, 739, 14, C.muted, 'left', 700);
    return [startButton];
    
  }
  function wordTile(word, x, y, fill, color, size = 30) {
    ctx.fillStyle = fill; ctx.font = `800 ${size}px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(word.toUpperCase(), x, y);
  }
  function drawTimer(world) {
    const fraction = world.state.timeLeft / 60;
    rounded(ctx, 865, 145, 340, 12, 6, '#e0d9c9');
    rounded(ctx, 865, 145, 340 * fraction, 12, 6, fraction < 0.25 ? C.coral : C.teal);
    text(`${Math.ceil(world.state.timeLeft)}s`, 1205, 151, 16, fraction < 0.25 ? C.coral : C.ink, 'right', 800);
  }
  function ladder(world) {
    const s = world.state, current = world.current(), target = world.ladder().target;
    header(world); badge(`LADDER ${s.ladderIndex + 1} / 3`, 70, 119, 125);
    text('TIME', 865, 125, 12, C.muted, 'left', 800); drawTimer(world);
    rounded(ctx, 70, 173, 318, 429, 20, C.cream, '#e3dac8');
    text('YOUR WORD TRAIL', 98, 205, 13, C.muted, 'left', 850);
    ctx.strokeStyle = '#b9c7bd'; ctx.lineWidth = 3;
    for (let i = 0; i < s.chain.length; i += 1) {
      const y = 249 + i * 52;
      if (i < s.chain.length - 1) { ctx.beginPath(); ctx.moveTo(119, y + 15); ctx.lineTo(119, y + 44); ctx.stroke(); }
      ctx.fillStyle = i === s.chain.length - 1 ? C.amber : C.teal; ctx.beginPath(); ctx.arc(119, y, 17, 0, Math.PI * 2); ctx.fill();
      text(String(i + 1), 119, y, 12, C.white, 'center', 800);
      text(s.chain[i].toUpperCase(), 155, y, 24, i === s.chain.length - 1 ? C.ink : C.teal, 'left', 850);
      if (i === s.chain.length - 1) text('NOW', 332, y, 10, C.coral, 'right', 850);
    }
    const endY = Math.min(249 + s.chain.length * 52, 548);
    ctx.setLineDash([4, 5]); ctx.beginPath(); ctx.moveTo(119, endY); ctx.lineTo(119, endY + 26); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = C.coral; ctx.beginPath(); ctx.arc(119, endY + 35, 17, 0, Math.PI * 2); ctx.fill();
    text('◎', 119, endY + 35, 17, C.white, 'center', 800); text(target.toUpperCase(), 155, endY + 35, 24, C.coral, 'left', 850);
    text('TARGET', 332, endY + 35, 10, C.coral, 'right', 850);
    rounded(ctx, 415, 173, 790, 255, 20, '#e9e3d5');
    text('CURRENT WORD', 455, 208, 13, C.muted, 'left', 850);
    text(current.toUpperCase(), 455, 286, 70, C.ink, 'left', 900);
    text('CHANGE ONE LETTER → REACH', 455, 354, 14, C.teal, 'left', 850);
    wordTile(target, 762, 329, C.coral, C.white, 30);
    text('TYPE YOUR NEXT RUNG', 455, 464, 13, C.muted, 'left', 850);
    for (let i = 0; i < 4; i += 1) {
      const x = 455 + i * 74 + (s.shake > 0 ? Math.sin(s.shake * 90) * 7 : 0); rounded(ctx, x, 486, 60, 66, 12, s.typed[i] ? C.white : '#eee7d8', s.feedbackKind === 'bad' ? C.coral : s.typed[i] ? C.teal : '#d8cfbd');
      text((s.typed[i] || '·').toUpperCase(), x + 30, 519, 31, s.typed[i] ? C.ink : '#b7ad9a', 'center', 850);
    }
    const color = s.feedbackKind === 'good' ? C.teal : s.feedbackKind === 'bad' ? C.coral : s.feedbackKind === 'hint' ? '#986216' : C.muted;
    rounded(ctx, 455, 573, 700, 42, 12, s.feedbackKind === 'good' ? '#d7f0dc' : s.feedbackKind === 'bad' ? '#f8ddd4' : '#eee7d8');
    text(s.feedback, 476, 594, 15, color, 'left', 750);
    badge(`SCORE  ${s.score}`, 415, 636, 175, C.ink);
    badge(`STREAK  ×${s.streak}`, 604, 636, 150, s.streak ? C.teal : C.muted);
    badge(`HINTS  ${s.hintsLeft}`, 768, 636, 135, C.coral);
    drawKeyboard();
    button('H  HINT −50', 73, 625, 175, 42, 'soft', 'hint');
    button('ENTER  ↵', 1002, 625, 155, 42, 'dark', 'submit');
  }
  function drawKeyboard() {
    keyRects.length = 0;
    for (const row of KEYS) {
      for (let i = 0; i < row.letters.length; i += 1) {
        const x = row.x + i * 76; rounded(ctx, x, row.y, 66, 34, 9, C.white, '#ded6c5');
        text(row.letters[i].toUpperCase(), x + 33, row.y + 17, 15, C.ink, 'center', 750);
        keyRects.push({ id: `letter:${row.letters[i]}`, x, y: row.y, w: 66, h: 34 });
      }
    }
    keyRects.push(button('⌫', 139, 740, 106, 34, 'soft', 'backspace'));
    keyRects.push(button('ENTER', 1035, 740, 112, 34, 'dark', 'submit'));
  }
  function overlay(titleText, lines, buttons) {
    ctx.fillStyle = 'rgba(16,33,41,.72)'; ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    rounded(ctx, 335, 203, 610, 410, 24, C.paper);
    text(titleText, 640, 257, 38, C.ink, 'center', 850);
    lines.forEach((line, i) => text(line, 640, 322 + i * 39, 17, i === 0 ? C.teal : C.muted, 'center', 600));
    const btn = buttons();
    return btn;
  }
  function results(world, best) {
    header(world); badge('RACE COMPLETE', 70, 122, 155, C.coral);
    text('Every rung counts.', 70, 194, 45, C.ink, 'left', 850);
    text(`FINAL SCORE  ${world.state.score}`, 70, 254, 29, C.teal, 'left', 850);
    text(`PERSONAL BEST  ${best}`, 70, 292, 17, C.muted, 'left', 700);
    rounded(ctx, 70, 330, 1140, 315, 18, C.cream, '#e3dac8');
    text('LADDER', 100, 365, 12, C.muted, 'left', 850); text('WORD TRAIL', 250, 365, 12, C.muted, 'left', 850);
    text('RUNG', 850, 365, 12, C.muted, 'right', 850); text('SPEED', 1005, 365, 12, C.muted, 'right', 850); text('TOTAL', 1160, 365, 12, C.muted, 'right', 850);
    world.state.ladderRecords.forEach((record, i) => {
      const y = 414 + i * 70;
      ctx.strokeStyle = '#e2dac9'; ctx.beginPath(); ctx.moveTo(98, y + 29); ctx.lineTo(1180, y + 29); ctx.stroke();
      text(`${i + 1}`, 104, y, 22, C.teal, 'left', 850); text(`${record.start.toUpperCase()} → ${record.target.toUpperCase()}`, 145, y, 17, C.ink, 'left', 750);
      text(record.chain.map((word) => word.toUpperCase()).join('  ›  '), 310, y, 14, C.muted, 'left', 600);
      text(String(record.rungScore), 850, y, 16, C.ink, 'right', 700); text(record.cleared ? `+${record.speedBonus}` : '—', 1005, y, 16, C.teal, 'right', 700); text(String(record.total), 1160, y, 18, C.ink, 'right', 850);
      if (!record.cleared) text('TIME', 145, y + 21, 10, C.coral, 'left', 850);
    });
    text('The quickest bridges bank the biggest bonus.', 72, 690, 15, C.muted, 'left', 600);
    return [button('RACE AGAIN  ↻', 906, 694, 270, 54, 'bright', 'restart')];
  }
  function draw(world, screen, best) {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = C.deep; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(view.scale, 0, 0, view.scale, view.x, view.y); background();
    let buttons = [];
    if (screen === 'title') buttons = title(world, best);
    else if (screen === 'play') { ladder(world); buttons = keyRects.slice(); buttons.push({ id: 'hint', x: 73, y: 625, w: 175, h: 42 }, { id: 'submit', x: 1002, y: 625, w: 155, h: 42 }); }
    else if (screen === 'game-over') buttons = results(world, best);
    else if (screen === 'paused') buttons = overlay('Paused', ['Your ladder timer is waiting.', 'Press P to continue the climb.'], () => [button('RESUME', 500, 500, 280, 54, 'bright', 'resume')]);
    else if (screen === 'ladder-complete') {
      const record = world.state.ladderRecords[world.state.ladderRecords.length - 1];
      const lines = [`${record.start.toUpperCase()} → ${record.target.toUpperCase()}`, record.chain.map((word) => word.toUpperCase()).join('  ›  '), record.cleared ? `Rungs ${record.rungScore}  +  speed ${record.speedBonus}  =  ${record.total}` : `Rungs kept: ${record.total} · target was missed`];
      buttons = overlay(record.cleared ? 'Ladder banked!' : 'Time!', lines, () => [button(world.state.ladderIndex === 2 ? 'SEE RESULTS' : 'NEXT LADDER  →', 480, 520, 320, 54, 'bright', 'advance')]);
    }
    return { buttons, toLogical(clientX, clientY) { const r = canvas.getBoundingClientRect(); return { x: (clientX - r.left) / r.width * FIELD.width, y: (clientY - r.top) / r.height * FIELD.height }; } };
  }
  function hitTest(x, y, buttons) { return buttons.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h)?.id || null; }
  resize(); window.addEventListener('resize', resize);
  return { draw, hitTest, toLogical(clientX, clientY) { const r = canvas.getBoundingClientRect(); const px = (clientX - r.left) / r.width * canvas.width; const py = (clientY - r.top) / r.height * canvas.height; return { x: (px - view.x) / view.scale, y: (py - view.y) / view.scale }; } };
}
