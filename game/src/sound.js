// Tiny original sounds, synthesized with WebAudio at run time: no audio files, nothing
// downloaded. Everything is guarded, so the game plays silently when audio is unavailable
// (and screenshot mode never makes a sound).
export function createSound() {
  let ctx = null;
  let radioNoise = null;

  function ensure() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      return ctx;
    } catch {
      return null;
    }
  }

  function blip(freq, seconds, gainValue, when = 0) {
    const ac = ensure();
    if (!ac) return;
    const t = ac.currentTime + when;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(gainValue, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
    osc.connect(gain).connect(ac.destination);
    osc.start(t);
    osc.stop(t + seconds + 0.05);
  }

  function play(name) {
    if (name === 'click' || name === 'start' || name === 'restart') blip(660, 0.09, 0.08);
    else if (name === 'radio') {
      // A burst of soft static, then a two-note old-song motif.
      const ac = ensure();
      if (ac) {
        const len = Math.floor(ac.sampleRate * 1.1);
        const buffer = ac.createBuffer(1, len, ac.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < len; i += 1) {
          data[i] = (Math.random() * 2 - 1) * (1 - i / len) * 0.12;
        }
        const src = ac.createBufferSource();
        src.buffer = buffer;
        const filter = ac.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 1200;
        src.connect(filter).connect(ac.destination);
        src.start();
      }
      blip(392, 0.5, 0.06, 0.25);
      blip(523, 0.7, 0.06, 0.75);
    } else if (name === 'serve') {
      blip(330, 0.35, 0.08, 0);
      blip(415, 0.35, 0.08, 0.12);
      blip(494, 0.6, 0.08, 0.24);
    }
  }

  return { play };
}
