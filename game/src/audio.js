// Synthesised sound only — no audio files. A punch is a low thump, a kick a
// filtered whoosh, a block a short metallic clink, a round bell a clear tone
// and a knockout a deep gong. The context is created on the first user gesture,
// so the page never tries to play before it may.

export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        ctx = new AC();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function tone(freq, dur, type, gain, slideTo) {
    const ac = ensure();
    if (!ac || muted) return;
    const t0 = ac.currentTime;
    const osc = ac.createOscillator();
    const amp = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    amp.gain.setValueAtTime(gain, t0);
    amp.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(amp);
    amp.connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function noise(dur, gain, filterFreq) {
    const ac = ensure();
    if (!ac || muted) return;
    const t0 = ac.currentTime;
    const len = Math.max(1, Math.floor(ac.sampleRate * dur));
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buf;
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq;
    const amp = ac.createGain();
    amp.gain.setValueAtTime(gain, t0);
    amp.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(filter);
    filter.connect(amp);
    amp.connect(ac.destination);
    src.start(t0);
  }

  return {
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    get muted() {
      return muted;
    },
    play(name) {
      if (muted) return;
      switch (name) {
        case 'jab':
          tone(160, 0.09, 'sine', 0.5, 70);
          noise(0.06, 0.25, 900);
          break;
        case 'kick':
          noise(0.14, 0.4, 1400);
          tone(110, 0.12, 'sine', 0.55, 55);
          break;
        case 'special':
          noise(0.2, 0.5, 2400);
          tone(220, 0.22, 'sawtooth', 0.22, 60);
          break;
        case 'block':
          tone(1250, 0.07, 'square', 0.16, 900);
          tone(1900, 0.05, 'square', 0.1, 1400);
          break;
        case 'bell':
          tone(880, 0.5, 'sine', 0.35);
          tone(1320, 0.4, 'sine', 0.18);
          break;
        case 'gong':
          tone(98, 0.9, 'sine', 0.6, 48);
          tone(147, 0.7, 'sine', 0.3, 70);
          break;
        case 'jump':
          noise(0.08, 0.12, 1800);
          break;
        default:
          break;
      }
    },
  };
}
