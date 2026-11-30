// audio.js — procedural WebAudio bleeps: no audio files, no network.
// Every sound is a tiny oscillator envelope built at play time.

let audioContext = null;
let muted = false;

export function ensureAudio() {
  if (audioContext) return audioContext;
  try {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    audioContext = new Ctor();
  } catch {
    audioContext = null;
  }
  return audioContext;
}

export function resumeAudio() {
  const ctx = ensureAudio();
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function playTone(freq, duration, type, volume, slideTo) {
  if (muted) return;
  const ctx = ensureAudio();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch {
    // Sound is garnish; a failed bleep never breaks the game.
  }
}

export function playPickup() {
  playTone(740, 0.12, 'sine', 0.16, 1180);
}

export function playChop() {
  playTone(190, 0.09, 'square', 0.12, 90);
  playTone(320, 0.06, 'triangle', 0.08, 210);
}

export function playHit() {
  playTone(140, 0.16, 'sawtooth', 0.18, 60);
}

export function playCraft() {
  playTone(523, 0.1, 'triangle', 0.14);
  setTimeout(() => playTone(659, 0.1, 'triangle', 0.14), 90);
  setTimeout(() => playTone(784, 0.16, 'triangle', 0.14), 180);
}

export function playHurt() {
  playTone(220, 0.22, 'sawtooth', 0.16, 70);
}

export function playEat() {
  playTone(500, 0.08, 'sine', 0.14, 700);
  setTimeout(() => playTone(640, 0.1, 'sine', 0.12, 820), 80);
}

export function playHowl() {
  playTone(420, 0.7, 'sine', 0.07, 640);
  setTimeout(() => playTone(380, 0.6, 'sine', 0.05, 560), 250);
}

export function playDawn() {
  playTone(392, 0.14, 'triangle', 0.12);
  setTimeout(() => playTone(523, 0.14, 'triangle', 0.12), 130);
  setTimeout(() => playTone(659, 0.22, 'triangle', 0.12), 260);
}
