// Synthesized ambient sounds, made with plain WebAudio. No audio files,
// no network, nothing autoplays: start() is only ever called from a
// user click. One shared context, torn down fully on stop().

import type { AmbientKind } from './store';

interface AmbientNodes {
  ctx: AudioContext;
  master: GainNode;
  stop: () => void;
}

let active: AmbientNodes | null = null;

function getCtx(): AudioContext {
  const Ctx =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  return new Ctx();
}

/** 2 seconds of white noise, looped. */
function noiseBuffer(ctx: AudioContext): AudioBuffer {
  const len = ctx.sampleRate * 2;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  return buf;
}

function loopedNoise(ctx: AudioContext, buffer: AudioBuffer): AudioBufferSourceNode {
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  return src;
}

function buildRain(ctx: AudioContext, master: GainNode): () => void {
  const buf = noiseBuffer(ctx);
  // Steady patter: noise through a lowpass.
  const src = loopedNoise(ctx, buf);
  const low = ctx.createBiquadFilter();
  low.type = 'lowpass';
  low.frequency.value = 1400;
  const gain = ctx.createGain();
  gain.gain.value = 0.09;
  src.connect(low).connect(gain).connect(master);
  src.start();
  // Softer high shimmer with a slow swell, so it never sounds flat.
  const shimmer = loopedNoise(ctx, buf);
  shimmer.playbackRate.value = 0.7;
  const band = ctx.createBiquadFilter();
  band.type = 'bandpass';
  band.frequency.value = 4200;
  band.Q.value = 0.6;
  const shimmerGain = ctx.createGain();
  shimmerGain.gain.value = 0.015;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.008;
  lfo.connect(lfoGain).connect(shimmerGain.gain);
  shimmer.connect(band).connect(shimmerGain).connect(master);
  shimmer.start();
  lfo.start();
  return () => {
    src.stop();
    shimmer.stop();
    lfo.stop();
  };
}

function buildFireplace(ctx: AudioContext, master: GainNode): () => void {
  const buf = noiseBuffer(ctx);
  // Low rumble: noise through a deep lowpass.
  const src = loopedNoise(ctx, buf);
  const low = ctx.createBiquadFilter();
  low.type = 'lowpass';
  low.frequency.value = 320;
  const gain = ctx.createGain();
  gain.gain.value = 0.11;
  src.connect(low).connect(gain).connect(master);
  src.start();
  // Crackles: short bandpassed noise bursts at random intervals.
  let timer: number | null = null;
  let stopped = false;
  const crackle = () => {
    if (stopped) return;
    const burst = ctx.createBufferSource();
    burst.buffer = buf;
    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = 900 + Math.random() * 2200;
    band.Q.value = 2;
    const g = ctx.createGain();
    const t0 = ctx.currentTime;
    const peak = 0.05 + Math.random() * 0.12;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(peak, t0 + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.05 + Math.random() * 0.06);
    burst.connect(band).connect(g).connect(master);
    burst.start(t0, Math.random() * 1.5, 0.15);
    burst.stop(t0 + 0.2);
    timer = window.setTimeout(crackle, 120 + Math.random() * 650);
  };
  timer = window.setTimeout(crackle, 200);
  return () => {
    stopped = true;
    if (timer !== null) window.clearTimeout(timer);
    src.stop();
  };
}

function buildForest(ctx: AudioContext, master: GainNode): () => void {
  const buf = noiseBuffer(ctx);
  // Night wind: very low, slow-moving filtered noise.
  const src = loopedNoise(ctx, buf);
  const low = ctx.createBiquadFilter();
  low.type = 'lowpass';
  low.frequency.value = 420;
  const gain = ctx.createGain();
  gain.gain.value = 0.05;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.05;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 180;
  lfo.connect(lfoGain).connect(low.frequency);
  src.connect(low).connect(gain).connect(master);
  src.start();
  lfo.start();
  // Distant crickets: a faint high trill, pulsing slowly.
  const cricket = ctx.createOscillator();
  cricket.type = 'sine';
  cricket.frequency.value = 4300;
  const cricketGain = ctx.createGain();
  cricketGain.gain.value = 0;
  const pulse = ctx.createOscillator();
  pulse.frequency.value = 11;
  const pulseGain = ctx.createGain();
  pulseGain.gain.value = 0.006;
  pulse.connect(pulseGain).connect(cricketGain.gain);
  cricket.connect(cricketGain).connect(master);
  cricket.start();
  pulse.start();
  return () => {
    src.stop();
    lfo.stop();
    cricket.stop();
    pulse.stop();
  };
}

/** Start an ambient sound. Stops any sound already playing. */
export function startAmbient(kind: Exclude<AmbientKind, 'off'>): void {
  stopAmbient();
  try {
    const ctx = getCtx();
    if (ctx.state === 'suspended') void ctx.resume();
    const master = ctx.createGain();
    master.gain.value = 1;
    master.connect(ctx.destination);
    const stop =
      kind === 'rain'
        ? buildRain(ctx, master)
        : kind === 'fireplace'
          ? buildFireplace(ctx, master)
          : buildForest(ctx, master);
    active = { ctx, master, stop };
  } catch {
    // audio unavailable: the timer still works
  }
}

/** Stop the ambient sound, if any. Safe to call when nothing plays. */
export function stopAmbient(): void {
  if (!active) return;
  try {
    active.stop();
    active.master.disconnect();
    void active.ctx.close();
  } catch {
    // already torn down
  }
  active = null;
}
