export function createAudio() {
  let context = null, muted = false;
  function tone(freq, duration, type = 'sine', volume = 0.045, delay = 0) {
    if (muted) return;
    try {
      context ||= new (window.AudioContext || window.webkitAudioContext)();
      if (context.state === 'suspended') context.resume();
      const oscillator = context.createOscillator(), gain = context.createGain();
      oscillator.type = type; oscillator.frequency.value = freq;
      gain.gain.setValueAtTime(volume, context.currentTime + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + delay + duration);
      oscillator.connect(gain); gain.connect(context.destination);
      oscillator.start(context.currentTime + delay); oscillator.stop(context.currentTime + delay + duration);
    } catch { /* Audio is an optional flourish; unsupported browsers stay playable. */ }
  }
  return {
    setMuted(value) { muted = value; },
    key() { tone(520, 0.035, 'triangle', 0.025); },
    rung() { tone(660, 0.12); tone(880, 0.17, 'sine', 0.035, 0.08); },
    miss() { tone(170, 0.15, 'square', 0.025); },
    bank() { tone(523, 0.2); tone(659, 0.2, 'sine', 0.04, 0.12); tone(784, 0.35, 'sine', 0.04, 0.24); },
    tick() { tone(740, 0.04, 'square', 0.018); }
  };
}
