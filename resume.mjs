import { readFile } from "node:fs/promises";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ArrowLeft, ArrowUpRight, ChevronDown, Download, FileText } from "lucide-react";
import { getDocument, PDFDateString } from "pdfjs-dist/legacy/build/pdf.mjs";

const icon = (component) => renderToStaticMarkup(createElement(component, { "aria-hidden": true }));

// Keep file information and actions usable even when the browser cannot load the preview.
export async function resumePage() {
  const bytes = await readFile("public/resume.pdf");
  const size = (bytes.length / 1000).toFixed(1) + " kB";
  const task = getDocument({ data: new Uint8Array(bytes) });
  let count, updated;
  try {
    const pdf = await task.promise;
    count = pdf.numPages;
    const { info } = await pdf.getMetadata();
    const date = PDFDateString.toDateObject(info.ModDate || info.CreationDate);
    updated = date?.toLocaleDateString("en-GB", {
      day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
    });
  } finally {
    await task.destroy();
  }
  const dateRow = updated ? `<div><dt>Last updated</dt><dd>${updated}</dd></div>` : "";
  return `
    <a class="resume-back" href="/">${icon(ArrowLeft)} Back to portfolio</a>
    <h1>Résumé<span>.</span></h1>
    <div class="resume-layout">
      <aside class="file-panel" aria-label="File details">
        <div class="file-info">
          <h2>File details</h2>
          <strong>${icon(FileText)} resume.pdf</strong>
          <dl>
            <div><dt>Format</dt><dd>PDF</dd></div>
            <div><dt>File size</dt><dd>${size}</dd></div>
            <div><dt>Pages</dt><dd>${count}</dd></div>
            ${dateRow}
          </dl>
        </div>
        <div class="actions">
          <a class="button" href="/resume.pdf" download="Katlego-Munisola-Resume.pdf">${icon(Download)} Download</a>
          <a href="/resume.pdf" target="_blank" rel="noopener">Open PDF ${icon(ArrowUpRight)}</a>
        </div>
        <details>
          <summary>PDF · ${count} ${count === 1 ? "page" : "pages"} · ${size} ${icon(ChevronDown)}</summary>
          <dl><div><dt>Filename</dt><dd>resume.pdf</dd></div>${dateRow}</dl>
        </details>
      </aside>
      <div id="resume-viewer"></div>
    </div>`;
}
