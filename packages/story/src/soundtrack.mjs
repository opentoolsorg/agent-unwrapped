// An original loop that the browser plays live, so there is no audio file or music license.
// At 96 BPM, eight beats last five seconds. That is the length of one story slide.

const BEAT_SECONDS = 60 / 96;
const LOOK_AHEAD_SECONDS = 0.4;
const VOLUME = 0.5;

const CHORDS = [
  { bass: 45, notes: [57, 60, 64, 67] },
  { bass: 41, notes: [57, 60, 65, 67] },
  { bass: 48, notes: [55, 60, 64, 71] },
  { bass: 43, notes: [55, 59, 62, 69] },
];
const MELODY = [76, null, 79, 81, null, 79, 76, null, 74, null, 76, 72, null, 74, 71, null];

const pitch = (note) => 440 * 2 ** ((note - 69) / 12);

function createInstruments(context) {
  const master = context.createGain();
  master.gain.value = 0;
  const limiter = context.createDynamicsCompressor();
  master.connect(limiter).connect(context.destination);

  const echo = context.createDelay(1);
  echo.delayTime.value = BEAT_SECONDS * 0.75;
  const feedback = context.createGain();
  feedback.gain.value = 0.3;
  echo.connect(feedback).connect(echo);
  echo.connect(master);

  const noise = context.createBuffer(1, context.sampleRate, context.sampleRate);
  const samples = noise.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;

  function envelope(time, attack, length, level) {
    const gain = context.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(level, time + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + length);
    gain.connect(master);
    return gain;
  }

  function tone(note, time, { type = 'sine', attack = 0.01, length, level, cutoff = 8000, echoed = false }) {
    const oscillator = context.createOscillator();
    oscillator.type = type;
    oscillator.frequency.value = pitch(note);
    const filter = context.createBiquadFilter();
    filter.frequency.value = cutoff;
    const gain = envelope(time, attack, length, level);
    oscillator.connect(filter).connect(gain);
    if (echoed) gain.connect(echo);
    oscillator.start(time);
    oscillator.stop(time + length);
  }

  function hiss(time, { frequency, length, level }) {
    const source = context.createBufferSource();
    source.buffer = noise;
    const filter = context.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = frequency;
    source.connect(filter).connect(envelope(time, 0.002, length, level));
    source.start(time, Math.random() * 0.5, length);
  }

  function kick(time) {
    const oscillator = context.createOscillator();
    oscillator.frequency.setValueAtTime(130, time);
    oscillator.frequency.exponentialRampToValueAtTime(44, time + 0.12);
    oscillator.connect(envelope(time, 0.004, 0.32, 0.75));
    oscillator.start(time);
    oscillator.stop(time + 0.32);
  }

  return { master, tone, hiss, kick };
}

function playBeat({ tone, hiss, kick }, beat, time) {
  const chord = CHORDS[Math.floor(beat / 4) % CHORDS.length];
  const half = BEAT_SECONDS / 2;
  const drums = beat >= 8;
  if (beat % 4 === 0) {
    for (const note of chord.notes) {
      tone(note, time, { type: 'sawtooth', attack: 0.35, length: BEAT_SECONDS * 4.4, level: 0.045, cutoff: 900 });
    }
  }
  if (beat % 2 === 0) tone(chord.bass, time, { type: 'triangle', length: BEAT_SECONDS * 1.6, level: 0.32, cutoff: 500 });
  if (drums) {
    if (beat % 2 === 0) kick(time);
    else hiss(time, { frequency: 1400, length: 0.18, level: 0.2 });
    hiss(time + half, { frequency: 7000, length: 0.05, level: 0.09 });
  }
  [0, 1].forEach((step) => {
    const note = MELODY[(beat * 2 + step) % MELODY.length];
    if (note) tone(note, time + step * half, { type: 'triangle', attack: 0.005, length: 0.5, level: 0.11, echoed: true });
  });
}

/** Browsers allow sound only after a click, so call play() from a click handler. */
export function createSoundtrack() {
  let context = null;
  let instruments = null;
  let scheduler = null;
  let sleep = null;
  let beat = 0;
  let nextBeatAt = 0;

  function schedule() {
    while (nextBeatAt < context.currentTime + LOOK_AHEAD_SECONDS) {
      playBeat(instruments, beat, nextBeatAt);
      beat += 1;
      nextBeatAt += BEAT_SECONDS;
    }
  }

  function fadeTo(level, seconds) {
    const { gain } = instruments.master;
    gain.cancelScheduledValues(context.currentTime);
    gain.setTargetAtTime(level, context.currentTime, seconds / 4);
  }

  return {
    async play() {
      clearTimeout(sleep);
      if (!context) {
        context = new AudioContext();
        instruments = createInstruments(context);
      }
      if (scheduler) return;
      scheduler = setInterval(schedule, 100);
      await context.resume();
      nextBeatAt = Math.max(nextBeatAt, context.currentTime + 0.05);
      fadeTo(VOLUME, 0.4);
    },
    /** @param {number} [seconds] length of the fade-out */
    pause(seconds = 0.3) {
      if (!scheduler) return;
      clearInterval(scheduler);
      scheduler = null;
      fadeTo(0, seconds);
      sleep = setTimeout(() => context.suspend(), seconds * 1000 + 100);
    },
    /** A short chime for a scene change. */
    chime() {
      if (!scheduler) return;
      [76, 79, 84].forEach((note, i) => {
        instruments.tone(note, context.currentTime + i * 0.06, { length: 0.6, level: 0.09, echoed: true });
      });
    },
    close() {
      clearInterval(scheduler);
      clearTimeout(sleep);
      scheduler = null;
      context?.close();
      context = null;
    },
  };
}
