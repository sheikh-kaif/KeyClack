import { useEffect, useRef } from "react";
// Typewriter sounds generated with the Web Audio API (no audio files needed).
let ctx;
function noise(at, dur, freq, vol) {
  const buf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * dur), ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 4;
  const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  src.buffer = buf; f.type = "bandpass"; f.frequency.value = freq; f.Q.value = 0.9; g.gain.value = vol;
  src.connect(f).connect(g).connect(ctx.destination); src.start(at);
}
function tone(at, freq, dur, vol) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.frequency.value = freq;
  g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.001, at + dur);
  o.connect(g).connect(ctx.destination); o.start(at); o.stop(at + dur);
}
export function play(kind, volume) {
  if (!volume) return;
  ctx ||= new AudioContext(); ctx.resume();
  const t = ctx.currentTime, r = 0.92 + Math.random() * 0.16;
  const bell = (at) => { tone(at, 2100, 1.2, 0.25 * volume); tone(at, 5300, 0.5, 0.08 * volume); };
  if (kind === "bell") return bell(t);
  if (kind === "return") { // bell, ratcheting carriage slide, then the stop
    bell(t);
    for (let i = 0; i < 14; i++) noise(t + 0.08 + i * 0.022, 0.014, 3200 + i * 90, 1.6 * volume);
    noise(t + 0.41, 0.07, 700, 2.5 * volume);
    return;
  }
  const low = kind === "space" || kind === "back";
  noise(t, 0.012, (low ? 2200 : 5200) * r, 3 * volume);          // sharp snap
  noise(t + 0.004, 0.028, (low ? 1200 : 2800) * r, 2.2 * volume); // metal strike
  noise(t + 0.014, 0.04, (low ? 400 : 900) * r, 0.7 * volume);    // body
  tone(t, (low ? 100 : 190) * r, 0.03, 0.2 * volume);
}

// Plays the carriage return when the cursor drops to a new line on the paper.
export function useLineSound(typed, volume) {
  const paper = useRef(null), last = useRef(0);
  useEffect(() => {
    const top = paper.current?.querySelector(".caret")?.offsetTop;
    if (top === undefined) return;
    if (typed && top > last.current) play("return", volume);
    last.current = top;
  }, [typed]);
  // Keep the carriage bar, slider and lamp glow under the cursor.
  useEffect(() => {
    const move = () => {
      const p = paper.current, caret = p?.querySelector(".caret") || p?.lastElementChild;
      if (!caret) return;
      p.style.setProperty("--x", caret.offsetLeft + caret.offsetWidth / 2 + "px");
      p.style.setProperty("--y", caret.offsetTop + caret.offsetHeight + "px");
    };
    move();
    document.fonts?.ready.then(move);
    addEventListener("resize", move);
    return () => removeEventListener("resize", move);
  });
  return paper;
}
