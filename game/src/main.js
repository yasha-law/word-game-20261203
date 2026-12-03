import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld } from './world.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createRenderer, SCREEN_GAME_OVER, SCREEN_LADDER_COMPLETE, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;
const params = new URLSearchParams(location.search);
const seedInput = Number.parseInt(params.get('seed') || '1', 10);
const seed = Number.isInteger(seedInput) ? seedInput : 1;
const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();
let best = readBest();
let sceneButtons = [];
function readBest() { try { return Number.parseInt(localStorage.getItem(BEST_KEY) || '0', 10) || 0; } catch { return 0; } }
function saveBest(value) { try { localStorage.setItem(BEST_KEY, String(value)); } catch { /* Best score remains available for this visit. */ } }
function announce(message) { status.textContent = message; }
function updateBest() { if (world.state.score > best) { best = world.state.score; saveBest(best); } }
function handle(action) {
  const s = world.state;
  if (action.type === 'pointer') {
    const point = renderer.toLogical(action.clientX, action.clientY);
    const hit = renderer.hitTest(point.x, point.y, sceneButtons);
    if (hit?.startsWith('letter:')) action = { type: 'letter', value: hit.slice(7) };
    else if (hit) action = { type: hit };
    else return;
  }
  if (action.type === 'letter' && s.screen === SCREEN_PLAY) {
    if (s.typed.length < 4) { s.typed += action.value; audio.key(); } return;
  }
  if (action.type === 'backspace' && s.screen === SCREEN_PLAY) { s.typed = s.typed.slice(0, -1); audio.key(); return; }
  if (action.type === 'submit') {
    if (s.screen === SCREEN_TITLE) { world.start(); announce('Ladder one. Change one letter at a time.'); return; }
    if (s.screen === SCREEN_PLAY) { const result = world.submitGuess(); result.ok ? audio.rung() : audio.miss(); if (s.screen === SCREEN_LADDER_COMPLETE) { audio.bank(); updateBest(); } announce(s.feedback); return; }
  }
  if (action.type === 'start' && s.screen === SCREEN_TITLE) { world.start(); announce('Ladder one. Change one letter at a time.'); return; }
  if (action.type === 'restart') { world.start(); announce('New race. Build your first bridge.'); return; }
  if (action.type === 'hint' && s.screen === SCREEN_PLAY) { const answer = world.hint(); if (answer) { s.typed = answer; audio.key(); announce(s.feedback); } return; }
  if (action.type === 'pause') {
    if (s.screen === SCREEN_PLAY) { s.screen = SCREEN_PAUSED; announce('Paused. Press P to resume.'); }
    else if (s.screen === SCREEN_PAUSED) { s.screen = SCREEN_PLAY; announce('Back on the ladder.'); }
    return;
  }
  if (action.type === 'resume' && s.screen === SCREEN_PAUSED) { s.screen = SCREEN_PLAY; return; }
  if (action.type === 'advance' && s.screen === SCREEN_LADDER_COMPLETE) { world.advance(); if (s.screen === SCREEN_GAME_OVER) updateBest(); announce(`Ladder ${s.ladderIndex + 1}. Keep climbing.`); return; }
  if (action.type === 'mute') { s.muted = !s.muted; audio.setMuted(s.muted); announce(s.muted ? 'Sound off.' : 'Sound on.'); }
}
createInput(canvas, handle);
const shot = params.get('shot');
if (shot) {
  const staged = stageShot(shot, world);
  let painted = 0;
  function paintShot() {
    const result = renderer.draw(world, staged.screen, staged.best); sceneButtons = result.buttons; painted += 1;
    if (painted < 2) requestAnimationFrame(paintShot); else window.__shotReady = true;
  }
  requestAnimationFrame(paintShot);
} else {
  let accumulator = 0, last = performance.now(), lowTick = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME); last = now;
    if (world.state.screen === SCREEN_PLAY) {
      while (accumulator >= STEP && world.state.screen === SCREEN_PLAY) {
        const before = Math.ceil(world.state.timeLeft); world.tick(STEP);
        if (before <= 10 && Math.ceil(world.state.timeLeft) < before && lowTick !== before) { audio.tick(); lowTick = before; }
        accumulator -= STEP;
      }
      if (world.state.screen === SCREEN_LADDER_COMPLETE) { updateBest(); if (world.state.feedbackKind === 'good') audio.bank(); }
      if (world.state.screen === SCREEN_GAME_OVER) updateBest();
    } else accumulator = 0;
    const result = renderer.draw(world, world.state.screen, best); sceneButtons = result.buttons;
  }
  announce('Rung Rush. Press Enter or click Start Climb.'); requestAnimationFrame(frame);
}
