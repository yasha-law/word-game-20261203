import { STEP } from './config.js';
import { shortestPath } from './ladder.js';
import { SCREEN_GAME_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'end') return { screen: SCREEN_TITLE, best: 0 };
  world.start();
  if (name === 'play') {
    let guard = 0;
    while (world.state.chain.length < 4 && guard++ < 4) {
      const path = shortestPath(world.current(), world.ladder().target);
      if (!path || path.length < 2) break;
      world.submitGuess(path[1]); world.tick(STEP * 97);
      if (world.state.screen === 'ladder-complete') world.advance();
    }
    const path = shortestPath(world.current(), world.ladder().target);
    if (path && path.length > 1) world.state.typed = path[1].slice(0, 2);
    return { screen: SCREEN_PLAY, best: 0 };
  }
  for (let ladderIndex = 0; ladderIndex < 3; ladderIndex += 1) {
    let guard = 0;
    while (world.state.screen === 'play' && guard++ < 20) {
      const path = shortestPath(world.current(), world.ladder().target);
      if (!path || path.length < 2) break;
      world.submitGuess(path[1]); world.tick(STEP * 10);
    }
    if (world.state.screen === 'ladder-complete') world.advance();
  }
  if (world.state.screen !== SCREEN_GAME_OVER) world.state.screen = SCREEN_GAME_OVER;
  return { screen: SCREEN_GAME_OVER, best: world.state.score };
}
