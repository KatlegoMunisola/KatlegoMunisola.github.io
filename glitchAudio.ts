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

// Band-limited radio hiss with irregular crackle and brief reception dips.
export function pulse(rate: number) {
  const samples = new Float32Array(Math.ceil(rate * duration));
  const filter = (hz: number) => 1 - Math.exp((-2 * Math.PI * hz) / rate);
  const treble = filter(5100),
    bass = filter(480),
    decay = Math.exp(-1 / (rate * 0.0025));
  let seed = 417,
    high = 0,
    low = 0,
    crackle = 0;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  for (let i = 0; i < samples.length; i++) {
    const t = i / rate;
    if (random() < 55 / rate) crackle = 0.4 + random();
    crackle *= decay;
    const noise = (2 * random() - 1) * (0.75 + crackle);
    high += treble * (noise - high);
    low += bass * (high - low);
    const fade = Math.min(1, t / 0.006, (duration - t) / 0.022);
    const reception =
      1 -
      0.65 * Math.exp(-(((t - 0.093) / 0.012) ** 2)) -
      0.38 * Math.exp(-(((t - 0.19) / 0.021) ** 2));
    samples[i] = 0.108 * fade * reception * Math.tanh(1.35 * (high - low));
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
