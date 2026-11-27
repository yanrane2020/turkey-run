// Sound, synthesised with the Web Audio API: no audio files. Short effects for every game event and a
// small banjo-like chase tune while a run is on. The context starts on the first key or click.

const NOTES = { C4: 261.63, D4: 293.66, E4: 329.63, G4: 392, A4: 440, C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A3: 220, G3: 196, C3: 130.81, F3: 174.61 };
const MELODY = ['C5', 'A4', 'G4', 'E4', 'G4', 'A4', 'C5', 'D5', 'E5', 'D5', 'C5', 'A4', 'G4', 'A4', 'C5', null];
const BASS = ['C3', 'G3', 'F3', 'G3'];

export function createAudio() {
  let ctx = null;
  let master = null;
  let muted = false;
  let musicOn = false;
  let nextNote = 0;
  let step = 0;
  let timer = null;

  function ensure() {
    if (ctx) return ctx;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.5;
    master.connect(ctx.destination);
    return ctx;
  }

  function tone(freq, start, dur, { type = 'square', vol = 0.2, slide = 0 } = {}) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), start + dur);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(vol, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(gain).connect(master);
    osc.start(start);
    osc.stop(start + dur + 0.02);
  }

  function noise(start, dur, { vol = 0.2, freq = 1200, q = 1 } = {}) {
    const length = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let seed = 12345;
    for (let i = 0; i < length; i += 1) {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      data[i] = (seed / 0x7fffffff) * 2 - 1;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    filter.Q.value = q;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    src.connect(filter).connect(gain).connect(master);
    src.start(start);
  }

  const effects = {
    jump: (t) => tone(330, t, 0.16, { slide: 330, vol: 0.14 }),
    flap: (t) => { noise(t, 0.08, { vol: 0.25, freq: 900 }); tone(520, t, 0.1, { slide: 200, vol: 0.08, type: 'triangle' }); },
    land: (t) => tone(110, t, 0.08, { type: 'triangle', vol: 0.12 }),
    corn: (t) => { tone(880, t, 0.07, { vol: 0.1 }); tone(1320, t + 0.06, 0.1, { vol: 0.1 }); },
    golden: (t) => [523, 659, 784, 1046].forEach((f, i) => tone(f, t + i * 0.07, 0.14, { vol: 0.12, type: 'triangle' })),
    hit: (t) => { noise(t, 0.25, { vol: 0.5, freq: 500, q: 0.7 }); tone(180, t, 0.3, { type: 'sawtooth', slide: -120, vol: 0.18 }); },
    sizzle: (t) => noise(t, 0.4, { vol: 0.35, freq: 3500, q: 0.5 }),
    windup: (t) => tone(600, t, 0.12, { slide: 500, vol: 0.06, type: 'triangle' }),
    throw: (t) => noise(t, 0.22, { vol: 0.35, freq: 2400, q: 2 }),
    spotted: (t) => { tone(988, t, 0.1, { vol: 0.12 }); tone(1318, t + 0.11, 0.16, { vol: 0.12 }); },
    lost: (t) => tone(660, t, 0.3, { slide: -300, vol: 0.08, type: 'triangle' }),
    hide: (t) => tone(240, t, 0.12, { slide: -80, vol: 0.12, type: 'triangle' }),
    dash: (t) => { noise(t, 0.3, { vol: 0.3, freq: 1500, q: 0.8 }); tone(220, t, 0.25, { slide: 440, vol: 0.08 }); },
    nearmiss: (t) => tone(1568, t, 0.12, { vol: 0.08, type: 'triangle' }),
    stage: (t) => [392, 523, 659].forEach((f, i) => tone(f, t + i * 0.1, 0.18, { vol: 0.12 })),
    caught: (t) => [392, 370, 349, 262].forEach((f, i) => tone(f, t + i * 0.22, i === 3 ? 0.7 : 0.22, { type: 'sawtooth', vol: 0.14, slide: i === 3 ? -60 : 0 })),
    escaped: (t) => [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, t + i * 0.11, i === 5 ? 0.5 : 0.14, { vol: 0.13 })),
    click: (t) => tone(700, t, 0.05, { vol: 0.08 }),
  };

  function scheduleMusic() {
    if (!ctx || !musicOn) return;
    const beat = 0.16;
    while (nextNote < ctx.currentTime + 0.3) {
      const note = MELODY[step % MELODY.length];
      if (note) tone(NOTES[note], nextNote, beat * 0.9, { type: 'triangle', vol: 0.05 });
      if (step % 4 === 0) tone(NOTES[BASS[(step / 4) % BASS.length]], nextNote, beat * 1.8, { type: 'square', vol: 0.035 });
      if (step % 2 === 1) noise(nextNote, 0.03, { vol: 0.05, freq: 6000, q: 1 });
      nextNote += beat;
      step += 1;
    }
  }

  return {
    unlock() {
      if (!ensure()) return;
      if (ctx.state === 'suspended') ctx.resume();
    },
    play(name) {
      if (!ctx || muted || !effects[name]) return;
      effects[name](ctx.currentTime + 0.005);
    },
    music(on) {
      if (on === musicOn) return;
      musicOn = on;
      if (on && ctx) {
        nextNote = ctx.currentTime + 0.05;
        timer = setInterval(scheduleMusic, 100);
      } else if (timer) {
        clearInterval(timer);
        timer = null;
      }
    },
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.5;
      return muted;
    },
    get muted() {
      return muted;
    },
  };
}
