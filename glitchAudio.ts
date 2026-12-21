import { useLayoutEffect, useState } from "react";

const key = "katlego-glitch-audio";
const duration = 0.16;
function preference() {
  try {
    return localStorage.getItem(key) === "on";
  } catch {
    return false;
  }
}

// A short, gated digital chirp with sample-and-hold noise and soft edges.
export function pulse(rate: number) {
  const samples = new Float32Array(Math.ceil(rate * duration));
  let noise = 0,
    seed = 71;
  for (const [start, length, hz] of [
    [0, 0.044, 880],
    [0.054, 0.026, 1320],
    [0.096, 0.06, 440],
  ]) {
    for (let i = 0; i < rate * length; i++) {
      const t = i / rate;
      if (i % Math.max(1, Math.floor(rate / 7500)) === 0) {
        seed = (seed * 16807) % 2147483647;
        noise = seed / 1073741824 - 1;
      }
      const envelope =
        Math.min(1, t / 0.003, (length - t) / 0.009) * Math.exp(-18 * t);
      const tone = Math.sin(2 * Math.PI * hz * (t - 3 * t * t));
      samples[Math.floor(start * rate) + i] =
        envelope * (0.048 * noise + 0.066 * tone);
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
