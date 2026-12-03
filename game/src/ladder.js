import { LADDER_PAIRS, WORDS } from './words.js';
import { SCORE } from './config.js';

export const WORD_SET = new Set(WORDS);
export function oneLetterApart(a, b) {
  if (a === b || a.length !== 4 || b.length !== 4) return false;
  let changes = 0;
  for (let i = 0; i < 4; i += 1) if (a[i] !== b[i] && ++changes > 1) return false;
  return changes === 1;
}
export function shortestPath(start, target) {
  const queue = [[start]], seen = new Set([start]);
  for (let q = 0; q < queue.length; q += 1) {
    const path = queue[q], tail = path[path.length - 1];
    if (tail === target) return path;
    for (const word of WORDS) {
      if (!seen.has(word) && oneLetterApart(tail, word)) {
        seen.add(word); queue.push([...path, word]);
      }
    }
  }
  return null;
}
export function verifiedPairs() {
  return LADDER_PAIRS.map(([start, target]) => ({ start, target, path: shortestPath(start, target) }));
}
export function chooseLadders(random, count = 3) {
  const pairs = verifiedPairs().filter((pair) => pair.path && pair.path.length >= 4 && pair.path.length <= 7);
  if (pairs.length < count) throw new Error('Not enough verified ladders');
  for (let i = pairs.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1)); [pairs[i], pairs[j]] = [pairs[j], pairs[i]];
  }
  return pairs.slice(0, count).map(({ start, target }) => ({ start, target, path: shortestPath(start, target) }));
}
export function validateGuess(current, guess) {
  const word = guess.toLowerCase();
  if (!WORD_SET.has(word)) return { ok: false, reason: 'not a word' };
  if (word === current) return { ok: false, reason: 'that is the same word' };
  if (!oneLetterApart(current, word)) return { ok: false, reason: 'change exactly one letter' };
  return { ok: true, word };
}
export function nextHint(current, target) {
  const path = shortestPath(current, target);
  return path && path.length > 1 ? path[1] : null;
}
export function rungPoints(streak) { return SCORE.rung + Math.max(0, streak) * SCORE.streakStep; }
export function speedBonus(secondsLeft) { return Math.max(0, Math.floor(secondsLeft)) * SCORE.speedPerSecond; }
