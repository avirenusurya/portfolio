// Every sound is made on the spot from noise and simple waves. No recordings.
export function createSound() {
  const ac = new AudioContext(), out = ac.createGain(), comp = ac.createDynamicsCompressor(); out.gain.value = 0.8; out.connect(comp).connect(ac.destination);
  const noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); { const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  // A soft echo, like a wet street
  const echo = ac.createDelay(1), back = ac.createGain(), wet = ac.createGain(); echo.delayTime.value = 0.29; back.gain.value = 0.38; wet.gain.value = 0.35; echo.connect(back).connect(echo); echo.connect(wet).connect(out);
  const hiss = (type: BiquadFilterType, f: number, q: number, g: number) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), v = ac.createGain(); s.buffer = noise; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; v.gain.value = g; s.connect(b).connect(v).connect(out); s.start(); return { b, v }; };
  const fall = [hiss('highpass', 2600, 0.3, 0.016), hiss('bandpass', 520, 0.4, 0.03)]; const wind = hiss('bandpass', 420, 1.1, 0), ink = hiss('bandpass', 900, 2.4, 0);
  const puff = (f: number, len: number, g: number, type: BiquadFilterType = 'lowpass') => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), v = ac.createGain(), t = ac.currentTime; s.buffer = noise; b.type = type; b.frequency.value = f; v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(b).connect(v).connect(out); s.start(t, Math.random()); s.stop(t + len); };
  const tone = (f: number, len: number, g: number, when = 0, type: OscillatorType = 'triangle') => { const o = ac.createOscillator(), v = ac.createGain(), t = ac.currentTime + when; o.type = type; o.frequency.value = f; v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + 0.008); v.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(v); v.connect(out); v.connect(echo); o.start(t); o.stop(t + len + 0.05); };
  const scale = [0, 2, 4, 7, 9], hz = (n: number) => 196 * 2 ** ((scale[((n % 5) + 5) % 5] + 12 * Math.floor(n / 5)) / 12); let last = 0;
  return {
    step(run: number, wetRoad: boolean) { puff(wetRoad ? 1500 : 620, 0.09 + run * 0.04, 0.07 + run * 0.07); if (wetRoad) puff(3200, 0.13, 0.02 + run * 0.02, 'highpass'); },
    jump() { puff(900, 0.16, 0.09); }, land(hard: number) { puff(340, 0.22, 0.12 + hard * 0.3); },
    /** One lit window, one note: higher up the building, higher in the scale. */
    light(row: number) { const t = ac.currentTime; if (t - last < 0.045) return; last = t; tone(hz(Math.round(row * 0.55)), 0.5, 0.05); },
    dive() { tone(98, 0.5, 0.2, 0, 'sine'); puff(700, 0.4, 0.25); },
    year() { [0, 2, 4, 5, 7, 9, 10, 12].forEach((n, i) => tone(hz(n), 2.6, 0.075, i * 0.07)); tone(98, 3.4, 0.24, 0, 'sine'); puff(1400, 1.3, 0.3); },
    air(speed: number, inInk: number) { const t = ac.currentTime; wind.v.gain.setTargetAtTime(Math.min(0.16, speed * 0.008), t, 0.15); wind.b.frequency.setTargetAtTime(320 + speed * 45, t, 0.15); ink.v.gain.setTargetAtTime(inInk * 0.16, t, 0.06); ink.b.frequency.setTargetAtTime(420 + speed * 75, t, 0.08); },
    rain(k: number) { fall[0].v.gain.setTargetAtTime(0.002 + 0.016 * k, ac.currentTime, 0.4); fall[1].v.gain.setTargetAtTime(0.008 + 0.024 * k, ac.currentTime, 0.4); },
    mute(on: boolean) { out.gain.setTargetAtTime(on ? 0 : 0.8, ac.currentTime, 0.05); }, pause(on: boolean) { on ? ac.suspend() : ac.resume(); },
  };
}
