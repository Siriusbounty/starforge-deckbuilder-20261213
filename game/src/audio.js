// Procedural WebAudio sounds: no audio files, every blip is synthesized.
let audioContext = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function tone(freq, dur, type = "sine", gain = 0.14, slideTo = null, delay = 0) {
  if (muted) return;
  try {
    audioContext = audioContext || new (window.AudioContext || window.webkitAudioContext)();
    const t0 = audioContext.currentTime + delay;
    const osc = audioContext.createOscillator();
    const amp = audioContext.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    amp.gain.setValueAtTime(gain, t0);
    amp.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(amp).connect(audioContext.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  } catch (e) { /* audio is optional decoration */ }
}

export function playCardSound() { tone(660, 0.12, "triangle", 0.12, 990); }
export function playHitSound() { tone(180, 0.18, "sawtooth", 0.16, 70); tone(90, 0.22, "square", 0.1, 50); }
export function playBlockSound() { tone(320, 0.16, "square", 0.1, 210); tone(520, 0.1, "triangle", 0.08, null, 0.05); }
export function playBurnSound() { tone(880, 0.25, "sawtooth", 0.07, 240); }
export function playHurtSound() { tone(240, 0.25, "sawtooth", 0.15, 110); }
export function playWinSound() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.28, "triangle", 0.13, null, i * 0.13)); }
export function playLoseSound() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.34, "triangle", 0.13, null, i * 0.17)); }
export function playCoinSound() { tone(1320, 0.1, "square", 0.07); tone(1760, 0.16, "square", 0.07, null, 0.08); }
