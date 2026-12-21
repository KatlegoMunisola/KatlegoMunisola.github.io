import { useLayoutEffect, useState } from "react";

const key = "katlego-glitch-audio";
const duration = 0.264;
function preference() {
  try {
    return localStorage.getItem(key) === "on";
  } catch {
    return false;
  }
}

// Interleave crushed noise and a rapidly alternating, metallic FM trill.
export function pulse(rate: number) {
  const samples = new Float32Array(Math.ceil(rate * duration));
  const ticks = [
    0,
    0.033,
    0.061,
    0.086,
    0.108,
    0.127,
    0.145,
    0.163,
    0.186,
    0.213,
    duration,
  ];
  let seed = 71,
    held = 0,
    smooth = 0,
    low = 0;
  for (let n = 0; n < ticks.length - 1; n++) {
    const length = ticks[n + 1] - ticks[n];
    const hz = (n % 2 ? 1350 : 810) * (1 - (0.28 * ticks[n]) / duration);
    const hold = Math.max(1, Math.round(rate / [7600, 11500, 5300][n % 3]));
    for (let i = 0; i < Math.floor(length * rate); i++) {
      const t = i / rate;
      if (i % hold === 0) {
        seed = (seed * 16807) % 2147483647;
        held = Math.round(7 * (seed / 1073741824 - 1)) / 7;
      }
      smooth += (held - smooth) * (1 - Math.exp(-26000 / rate));
      low += (smooth - low) * (1 - Math.exp(-3700 / rate));
      const phase = 2 * Math.PI * hz * t;
      const carrier = Math.sin(
        phase + 1.65 * Math.sin(phase * 1.43) + 0.42 * held,
      );
      const grit = 0.88 * (smooth - low) + (0.5 * Math.round(carrier * 4)) / 4;
      const gate = Math.max(
        0,
        Math.min(1, t / 0.0015, (length * 0.9 - t) / 0.004),
      );
      const envelope =
        gate * (1 - (0.65 * n) / ticks.length) * Math.exp(-17 * t);
      samples[Math.floor(ticks[n] * rate) + i] =
        0.108 * envelope * Math.tanh(1.55 * grit);
    }
  }
  return samples;
}

let context: AudioContext | undefined;
function unlock() {
  try {
    context ??= new AudioContext();
    if (context.state === "suspended") void context.resume().catch(() => {});
  } catch {
    /* Visual effects work without Web Audio. */
  }
}
function play() {
  if (!context || context.state !== "running") return;
  const buffer = context.createBuffer(
    1,
    Math.ceil(context.sampleRate * duration),
    context.sampleRate,
  );
  buffer.getChannelData(0).set(pulse(context.sampleRate));
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.connect(context.destination);
  source.start();
}

export function useGlitchSound() {
  const [enabled, setEnabled] = useState(preference);
  const [replay, setReplay] = useState(0);
  useLayoutEffect(() => {
    if (!enabled) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number | undefined;
    function effect(event: AnimationEvent) {
      if (
        !event.animationName.startsWith("glitch-") ||
        reduced.matches ||
        document.hidden
      )
        return;
      unlock();
      play();
      if (event.animationName === "glitch-name") {
        clearTimeout(timer);
        timer = window.setTimeout(() => {
          if (!document.hidden && !reduced.matches) play();
        }, 680);
      }
    }
    document.addEventListener("animationstart", effect);
    document.addEventListener("click", unlock, true);
    document.addEventListener("keydown", unlock, true);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("animationstart", effect);
      document.removeEventListener("click", unlock, true);
      document.removeEventListener("keydown", unlock, true);
    };
  }, [enabled]);
  function toggle() {
    if (!enabled) {
      unlock();
      setReplay((n) => n + 1);
    } else {
      void context?.close().catch(() => {});
      context = undefined;
    }
    try {
      localStorage.setItem(key, enabled ? "off" : "on");
    } catch {
      /* Session only. */
    }
    setEnabled(!enabled);
  }
  return { enabled, toggle, replay };
}
