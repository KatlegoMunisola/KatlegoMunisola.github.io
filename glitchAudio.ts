import { useLayoutEffect, useState } from "react";

const key = "katlego-glitch-audio";
function preference() {
  try {
    return localStorage.getItem(key) === "on";
  } catch {
    return false;
  }
}

let clip: Promise<AudioBuffer> | undefined;
function loadClip(ctx: AudioContext) {
  return (clip ??= fetch("/tech-transition.wav")
    .then((response) => {
      if (!response.ok) throw new Error("Audio unavailable");
      return response.arrayBuffer();
    })
    .then((data) => ctx.decodeAudioData(data))
    .catch((error) => {
      clip = undefined;
      throw error;
    }));
}

let context: AudioContext | undefined;
function unlock() {
  try {
    context ??= new AudioContext();
    void loadClip(context).catch(() => {});
    if (context.state !== "running" && context.state !== "closed")
      void context.resume().catch(() => {});
  } catch {
    /* Visual effects work without Web Audio. */
  }
}
async function play() {
  const ctx = context;
  if (!ctx) return;
  try {
    const buffer = await loadClip(ctx);
    if (
      ctx !== context ||
      ctx.state !== "running" ||
      document.hidden ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const volume = ctx.createGain();
    volume.gain.value = 0.45;
    source.connect(volume).connect(ctx.destination);
    source.start();
  } catch {
    /* Keep navigation usable if the file cannot be decoded. */
  }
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
