/// <reference types="vite/client" />
import { getDocument, GlobalWorkerOptions, TextLayer } from "pdfjs-dist/legacy/build/pdf.mjs";
import type { PDFPageProxy } from "pdfjs-dist";
import worker from "pdfjs-dist/legacy/build/pdf.worker.min.mjs?url";

GlobalWorkerOptions.workerSrc = worker;

export function load() {
  return getDocument({ url: "/resume.pdf" });
}

export async function paint(page: PDFPageProxy, paper: HTMLDivElement, scale: number, signal: AbortSignal) {
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  // Cap the backing store on high-density phones, especially when zoomed in.
  const ratio = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(8_000_000 / (viewport.width * viewport.height)));
  canvas.width = Math.round(viewport.width * ratio);
  canvas.height = Math.round(viewport.height * ratio);
  const drawing = page.render({ canvas, viewport, transform: [ratio, 0, 0, ratio, 0, 0] });
  const layer = document.createElement("div");
  layer.className = "pdf-text";
  layer.style.setProperty("--total-scale-factor", String(scale * page.userUnit));
  const text = new TextLayer({ container: layer, viewport, textContentSource: page.streamTextContent() });
  signal.addEventListener("abort", () => {
    drawing.cancel();
    text.cancel();
  }, { once: true });
  await Promise.all([drawing.promise, text.render()]);
  if (!signal.aborted) paper.replaceChildren(canvas, layer);
}
