// The game's state: one small puzzle chain, three steps, then the serve.
// pot -> radio -> cat can be done in any order; the chef only serves once all three are done.
// The state is plain data, so a screenshot can stage it directly (see shots.js).
export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_END = 'end';

export function createState() {
  return {
    screen: SCREEN_TITLE,
    pot: false,
    radio: false,
    cat: false,
    served: false,
    selected: null, // inventory id, or null
    line: null, // { who, text } shown in the dialogue box, or null
    hover: null, // hotspot id under the mouse, or null
    ticks: 0, // frames since play began (drives the steam and the music notes)
  };
}

/** How many of the three steps are done. */
export function progress(state) {
  return (state.pot ? 1 : 0) + (state.radio ? 1 : 0) + (state.cat ? 1 : 0);
}

export function allDone(state) {
  return progress(state) === 3;
}
