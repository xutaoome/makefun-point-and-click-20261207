// The screenshot scenes behind ?shot=cover|pot|radio|end.
// Each one plays the real click handlers forward from a fresh state, so the frame is what
// a short game really looks like — the same name always gives the same frame.
import { LINES } from './config.js';
import { SCREEN_END, SCREEN_PLAY } from './state.js';
import { handleClick } from './world.js';

/** The fixed animation time (seconds) every shot paints with, so steam and notes never move. */
export const SHOT_TIME = 1.2;

/**
 * Set `state` to the named scene and return the screen to draw over it.
 * cover: the opening frame. pot: chopsticks picked, noodles lifted. radio: the set playing
 * and the cat awake. end: the bowl served.
 */
export function stageShot(name, state) {
  state.screen = SCREEN_PLAY;
  state.ticks = 72; // 1.2 s at 60 fps
  if (name === 'pot') {
    handleClick(state, 1064, 434); // pick up the chopsticks
    handleClick(state, 185, 320); // lift the noodles from the pot
    state.hover = 'pot'; // show the pot's name tag, so this frame reads differently from the cover
    return { screen: SCREEN_PLAY };
  }
  if (name === 'radio') {
    handleClick(state, 1180, 230); // switch the radio on (the cat wakes)
    handleClick(state, 780, 330); // the cat opens its eyes
    return { screen: SCREEN_PLAY };
  }
  if (name === 'end') {
    handleClick(state, 1064, 434); // chopsticks
    handleClick(state, 185, 320); // noodles
    handleClick(state, 1180, 230); // radio
    handleClick(state, 780, 330); // cat
    handleClick(state, 580, 168); // serve the bowl to the chef
    state.line = LINES.serve;
    return { screen: SCREEN_END };
  }
  // cover (and anything else): the opening frame, untouched.
  state.line = LINES.start;
  return { screen: SCREEN_PLAY };
}
