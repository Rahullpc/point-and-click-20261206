// The Last Order at Warung Senja — every sound is synthesized live with
// WebAudio: a soft plucked loop for the night, a wok sizzle, a chime, a
// cat's meow and the pour of tea. No audio files, no network. M mutes.
export function createAudio() {
  const sys = {
    ctx: null,
    master: null,
    muted: false,
    musicTimer: null,
    nextPluck: 0,
    pluckStep: 0,
  };

  /** Build the context on the first user gesture; browsers forbid sound before one. */
  sys.ensure = function ensure() {
    if (sys.ctx) {
      if (sys.ctx.state === 'suspended') sys.ctx.resume();
      return true;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      sys.ctx = new AC();
      sys.master = sys.ctx.createGain();
      sys.master.gain.value = sys.muted ? 0 : 0.5;
      sys.master.connect(sys.ctx.destination);
      sys.startMusic();
      return true;
    } catch {
      return false;
    }
  };

  sys.setMuted = function setMuted(muted) {
    sys.muted = muted;
    if (sys.master && sys.ctx) sys.master.gain.setValueAtTime(muted ? 0 : 0.5, sys.ctx.currentTime);
  };

  /** One soft plucked note, like a kacapi string in the dark. */
  sys.pluck = function pluck(freq, when, vol) {
    const t = when;
    const osc = sys.ctx.createOscillator();
    const gain = sys.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
    osc.connect(gain);
    gain.connect(sys.master);
    osc.start(t);
    osc.stop(t + 1.5);
  };

  /** A slow pentatonic wander: D, F, G, A, C — the night never hurries. */
  sys.startMusic = function startMusic() {
    const scale = [293.66, 349.23, 392.0, 440.0, 523.25, 587.33, 698.46];
    const pattern = [0, 2, 4, 3, 5, 4, 2, 1, 0, 3, 4, 6, 5, 3, 2, 0];
    sys.nextPluck = sys.ctx.currentTime + 0.1;
    sys.musicTimer = window.setInterval(() => {
      if (!sys.ctx || sys.muted) return;
      const now = sys.ctx.currentTime;
      while (sys.nextPluck < now + 0.4) {
        const note = scale[pattern[sys.pluckStep % pattern.length]];
        sys.pluck(note, sys.nextPluck, 0.11);
        if (sys.pluckStep % 4 === 2) sys.pluck(note / 2, sys.nextPluck, 0.05);
        sys.nextPluck += 0.62;
        sys.pluckStep += 1;
      }
    }, 120);
  };

  /** Short filtered noise: the wok hissing when noodles land. */
  sys.sizzle = function sizzle() {
    if (!sys.ctx) return;
    const dur = 1.6;
    const buffer = sys.ctx.createBuffer(1, sys.ctx.sampleRate * dur, sys.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const src = sys.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = sys.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 4200;
    filter.Q.value = 0.6;
    const gain = sys.ctx.createGain();
    gain.gain.value = 0.25;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(sys.master);
    src.start();
  };

  /** A bright little chime when a dish is finished or served. */
  sys.chime = function chime() {
    if (!sys.ctx) return;
    const t = sys.ctx.currentTime;
    [880, 1108.7, 1318.5].forEach((freq, i) => {
      sys.pluck(freq, t + i * 0.09, 0.14);
    });
  };

  /** Mimi's meow: one oscillator sliding up and down. */
  sys.meow = function meow() {
    if (!sys.ctx) return;
    const t = sys.ctx.currentTime;
    const osc = sys.ctx.createOscillator();
    const gain = sys.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(620, t);
    osc.frequency.linearRampToValueAtTime(940, t + 0.18);
    osc.frequency.linearRampToValueAtTime(520, t + 0.45);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.16, t + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
    osc.connect(gain);
    gain.connect(sys.master);
    osc.start(t);
    osc.stop(t + 0.55);
  };

  /** Water pouring: noise falling through a lowpass filter. */
  sys.pour = function pour() {
    if (!sys.ctx) return;
    const dur = 0.9;
    const buffer = sys.ctx.createBuffer(1, sys.ctx.sampleRate * dur, sys.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = (Math.random() * 2 - 1) * 0.6;
    const src = sys.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = sys.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(900, sys.ctx.currentTime);
    filter.frequency.linearRampToValueAtTime(320, sys.ctx.currentTime + dur);
    const gain = sys.ctx.createGain();
    gain.gain.setValueAtTime(0.2, sys.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, sys.ctx.currentTime + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(sys.master);
    src.start();
  };

  /** A soft wooden click for picking things up. */
  sys.click = function click() {
    if (!sys.ctx) return;
    sys.pluck(660, sys.ctx.currentTime, 0.08);
  };

  return sys;
}
