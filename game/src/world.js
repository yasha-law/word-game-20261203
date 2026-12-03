import { LADDER_COUNT, LADDER_SECONDS } from './config.js';
import { chooseLadders, nextHint, rungPoints, speedBonus, validateGuess } from './ladder.js';

export function createWorld(random) {
  const state = {
    screen: 'title', ladders: [], ladderIndex: 0, chain: [], timeLeft: LADDER_SECONDS,
    score: 0, streak: 0, hintsLeft: 3, typed: '', feedback: 'Find the next rung.', feedbackKind: 'info',
    shake: 0, ladderScore: 0, ladderRecords: [], ladderElapsed: 0, muted: false
  };
  const ladder = () => state.ladders[state.ladderIndex];
  const current = () => state.chain[state.chain.length - 1];
  function beginLadder() {
    const item = ladder(); state.chain = [item.start]; state.timeLeft = LADDER_SECONDS;
    state.ladderElapsed = 0; state.hintsLeft = 3; state.streak = 0; state.ladderScore = 0;
    state.typed = ''; state.feedback = 'Change one letter. Build a bridge.'; state.feedbackKind = 'info';
  }
  function reset() {
    state.ladders = chooseLadders(random, LADDER_COUNT); state.ladderIndex = 0; state.score = 0;
    state.streak = 0; state.ladderRecords = []; state.screen = 'title'; beginLadder(); state.screen = 'title';
  }
  function start() { reset(); state.screen = 'play'; }
  function submitGuess(value = state.typed) {
    if (state.screen !== 'play') return { ok: false, reason: 'not playing' };
    const result = validateGuess(current(), value.trim()); state.typed = '';
    if (!result.ok) {
      state.streak = 0; state.feedback = result.reason; state.feedbackKind = 'bad'; state.shake = 0.22;
      return result;
    }
    state.chain.push(result.word); state.streak += 1;
    const points = rungPoints(state.streak - 1); state.score += points; state.ladderScore += points;
    state.feedback = `Rung +${points} · ${result.word.toUpperCase()}`; state.feedbackKind = 'good';
    if (result.word === ladder().target) completeLadder();
    return { ...result, points };
  }
  function completeLadder() {
    const bonus = speedBonus(state.timeLeft); state.score += bonus;
    state.ladderScore += bonus;
    state.ladderRecords.push({ start: ladder().start, target: ladder().target, chain: [...state.chain], rungScore: state.ladderScore - bonus, speedBonus: bonus, total: state.ladderScore, cleared: true });
    state.feedback = `Ladder banked! +${bonus} speed`; state.feedbackKind = 'good'; state.screen = 'ladder-complete';
  }
  function expireLadder() {
    state.ladderRecords.push({ start: ladder().start, target: ladder().target, chain: [...state.chain], rungScore: state.ladderScore, speedBonus: 0, total: state.ladderScore, cleared: false });
    state.feedback = 'Time! Your climbed rungs stay banked.'; state.feedbackKind = 'bad';
    if (state.ladderIndex === LADDER_COUNT - 1) state.screen = 'game-over';
    else state.screen = 'ladder-complete';
  }
  function advance() {
    if (state.screen !== 'ladder-complete') return;
    state.ladderIndex += 1;
    if (state.ladderIndex >= LADDER_COUNT) { state.screen = 'game-over'; return; }
    beginLadder(); state.screen = 'play';
  }
  function hint() {
    if (state.screen !== 'play' || state.hintsLeft <= 0) return null;
    const answer = nextHint(current(), ladder().target); if (!answer) return null;
    state.hintsLeft -= 1; state.score -= 50; state.ladderScore -= 50;
    state.feedback = `Hint · next rung is ${answer.toUpperCase()} (−50)`; state.feedbackKind = 'hint'; return answer;
  }
  function tick(dt) {
    if (state.screen !== 'play') return;
    state.timeLeft = Math.max(0, state.timeLeft - dt); state.ladderElapsed += dt;
    state.shake = Math.max(0, state.shake - dt);
    if (state.timeLeft === 0) expireLadder();
  }
  reset();
  return { state, reset, start, beginLadder, submitGuess, hint, tick, advance, current, ladder };
}
