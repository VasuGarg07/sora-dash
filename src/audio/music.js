import { BPM, chords, bassRoots, bassSteps, chordSteps, melody, kick, snare, hat } from './song.js';

const OPEN = 9000, MUFFLED = 420;
let band;
let muted = false;

async function assembleBand() {
  const Tone = await import('tone');
  await Tone.start();
  const master = new Tone.Volume(-15).toDestination();
  const filter = new Tone.Filter(OPEN, 'lowpass').connect(master);
  const echo = new Tone.FeedbackDelay('8n.', 0.28).connect(filter);
  echo.wet.value = 0.25;

  const keys = new Tone.PolySynth(Tone.FMSynth, {
    harmonicity: 2, modulationIndex: 1.6, volume: -13,
    envelope: { attack: 0.01, decay: 0.5, sustain: 0.25, release: 0.5 },
  }).connect(filter);
  const lead = new Tone.Synth({
    oscillator: { type: 'triangle8' }, volume: -5,
    envelope: { attack: 0.005, decay: 0.25, sustain: 0.15, release: 0.3 },
  }).connect(echo);
  const bass = new Tone.MonoSynth({
    oscillator: { type: 'sawtooth' }, volume: -9,
    envelope: { attack: 0.005, decay: 0.2, sustain: 0.5, release: 0.1 },
    filterEnvelope: { attack: 0.005, decay: 0.15, sustain: 0.3, baseFrequency: 110, octaves: 2.6 },
  }).connect(filter);
  const sparkle = new Tone.Synth({
    oscillator: { type: 'square8' }, volume: -Infinity,
    envelope: { attack: 0.003, decay: 0.1, sustain: 0.1, release: 0.08 },
  }).connect(echo);
  const drum = new Tone.MembraneSynth({ volume: -5, octaves: 5, pitchDecay: 0.03 }).connect(filter);
  const clap = new Tone.NoiseSynth({ volume: -15, envelope: { attack: 0.001, decay: 0.14, sustain: 0 } }).connect(filter);
  const tick = new Tone.NoiseSynth({ volume: -25, envelope: { attack: 0.001, decay: 0.035, sustain: 0 } }).connect(filter);

  const loop = (notes, step, hit) => {
    let last = -1;
    new Tone.Sequence((time, note) => {
      if (time <= last) return;
      last = time;
      hit(time, note);
    }, notes, step).start(0);
  };
  loop(melody, '8n', (time, note) => note && lead.triggerAttackRelease(note, '8n', time));
  const arpeggio = chords.flatMap((chord) => Array.from({ length: 16 }, (_, i) => chord[[0, 1, 2, 3, 2, 1, 3, 2][i % 8]]));
  loop(arpeggio, '16n', (time, note) => sparkle.triggerAttackRelease(Tone.Frequency(note).transpose(12), '32n', time));
  loop(kick, '16n', (time, on) => on && drum.triggerAttackRelease('C1', '8n', time));
  loop(snare, '16n', (time, on) => on && clap.triggerAttackRelease('16n', time));
  loop(hat, '16n', (time, on) => on && tick.triggerAttackRelease('32n', time));
  const everyBar = (steps, hit) => {
    let last = -1;
    const events = chords.flatMap((_, bar) => steps.map((step) => [{ '8n': bar * 8 + [step].flat()[0] }, { bar, step }]));
    const part = new Tone.Part((time, { bar, step }) => {
      if (time <= last) return;
      last = time;
      hit(time, bar, step);
    }, events).start(0);
    part.loop = true;
    part.loopEnd = { '1m': chords.length };
  };
  everyBar(chordSteps, (time, bar) => keys.triggerAttackRelease(chords[bar], '8n', time, 0.6));
  everyBar(bassSteps, (time, bar, [, length]) => bass.triggerAttackRelease(bassRoots[bar], { '8n': length * 0.85 }, time));

  const transport = Tone.getTransport();
  transport.bpm.value = BPM;
  master.mute = muted;
  return { transport, filter, master, sparkle };
}

const withBand = async (action) => band && action(await band);

export async function playMusic() {
  band ??= assembleBand();
  const { transport, filter } = await band;
  filter.frequency.rampTo(OPEN, 0.4);
  transport.bpm.rampTo(BPM, 0.4);
  transport.start();
}

export const pauseMusic = () => withBand(({ transport }) => transport.pause());
export const resumeMusic = () => withBand(({ transport }) => transport.start());
export const muffleMusic = () => withBand(({ filter }) => filter.frequency.rampTo(MUFFLED, 0.25));
export const quickenMusic = (amount) => withBand(({ transport }) => transport.bpm.rampTo(BPM * (1 + amount * 0.18), 2));

export const feverMusic = (on) => withBand(({ sparkle }) => sparkle.volume.rampTo(on ? -17 : -80, 0.3));

export function muteMusic(on) {
  muted = on;
  withBand(({ master }) => (master.mute = on));
}
