// Pocket Cup — audio.js
// One clear job: every sound the game makes, synthesised live with WebAudio so
// the entry ships no audio files. A whistle, a boot on the ball, and a crowd
// that swells when the ball crosses the line. Silent until the first gesture.

export function createAudio() {
  let context = null;
  let master = null;
  let muted = false;
  let crowdGain = null;
  let crowdSource = null;

  function ensure() {
    if (context) {
      if (context.state === 'suspended') context.resume();
      return true;
    }
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return false;
    context = new AudioContext();
    master = context.createGain();
    master.gain.value = 0.5;
    master.connect(context.destination);
    startCrowdBed();
    return true;
  }

  // A low, looping murmur under everything: filtered noise, quiet by default.
  function startCrowdBed() {
    const length = context.sampleRate * 2;
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      last = last * 0.96 + white * 0.04; // brown-ish, soft
      data[i] = last * 2.2;
    }
    crowdSource = context.createBufferSource();
    crowdSource.buffer = buffer;
    crowdSource.loop = true;
    const filter = context.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 420;
    filter.Q.value = 0.6;
    crowdGain = context.createGain();
    crowdGain.gain.value = 0.035;
    crowdSource.connect(filter).connect(crowdGain).connect(master);
    crowdSource.start();
  }

  function noiseBurst(duration, filterFreq, peak) {
    const length = Math.ceil(context.sampleRate * duration);
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = context.createBufferSource();
    source.buffer = buffer;
    const filter = context.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    filter.Q.value = 0.8;
    const gain = context.createGain();
    gain.gain.value = peak;
    source.connect(filter).connect(gain).connect(master);
    source.start();
  }

  function tone(freq, duration, type, peak, when = 0) {
    const osc = context.createOscillator();
    osc.type = type;
    osc.frequency.value = freq;
    const gain = context.createGain();
    const t0 = context.currentTime + when;
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(peak, t0 + 0.015);
    gain.gain.setValueAtTime(peak, t0 + duration * 0.7);
    gain.gain.linearRampToValueAtTime(0, t0 + duration);
    osc.connect(gain).connect(master);
    osc.start(t0);
    osc.stop(t0 + duration + 0.05);
  }

  return {
    unlock() { ensure(); },
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.5;
      return muted;
    },
    isMuted() { return muted; },

    kick(power) {
      if (!ensure() || muted) return;
      noiseBurst(0.09, 300 + power * 500, 0.25 + power * 0.45);
      tone(110 - power * 30, 0.1, 'sine', 0.3 + power * 0.3);
    },
    pass() {
      if (!ensure() || muted) return;
      noiseBurst(0.06, 700, 0.2);
    },
    bounce() {
      if (!ensure() || muted) return;
      tone(180, 0.05, 'sine', 0.12);
    },
    whistle(blasts) {
      if (!ensure() || muted) return;
      for (let i = 0; i < blasts; i++) {
        tone(2350, 0.32, 'square', 0.1, i * 0.42);
        tone(2470, 0.32, 'square', 0.06, i * 0.42);
      }
    },
    // The crowd erupts: a swell of noise over the bed, then settles back.
    cheer() {
      if (!ensure() || muted) return;
      if (crowdGain) {
        crowdGain.gain.cancelScheduledValues(context.currentTime);
        crowdGain.gain.setValueAtTime(crowdGain.gain.value, context.currentTime);
        crowdGain.gain.linearRampToValueAtTime(0.32, context.currentTime + 0.25);
        crowdGain.gain.exponentialRampToValueAtTime(0.035, context.currentTime + 3.2);
      }
      noiseBurst(1.4, 900, 0.35);
      noiseBurst(1.1, 1400, 0.2);
    },
    setCrowd(level) {
      if (!crowdGain || muted) return;
      crowdGain.gain.setTargetAtTime(0.035 + level * 0.05, context.currentTime, 0.4);
    },
  };
}
