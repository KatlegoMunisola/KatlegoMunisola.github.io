import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Maximize, Minimize, Minus, MoveHorizontal, Plus } from "lucide-react";
import type { PDFDocumentProxy, PDFPageProxy } from "pdfjs-dist";
import "./resume.css";

type Renderer = typeof import("./pdfRenderer");
type LoadedPDF = { pdf: PDFDocumentProxy; renderer: Renderer };

export default function ResumeViewer() {
  const [document, setDocument] = useState<LoadedPDF>();
  const [number, setNumber] = useState(1);
  const [page, setPage] = useState<PDFPageProxy>();
  const [width, setWidth] = useState(0);
  const [zoom, setZoom] = useState<number | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [error, setError] = useState(false);
  const [ready, setReady] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const paper = useRef<HTMLDivElement>(null);
  const expandButton = useRef<HTMLButtonElement>(null);
  const previous = useRef({ left: 0, top: 0, height: 0, zoom: null as number | null });
  const restore = useRef(false);

  useEffect(() => {
    let disposed = false;
    let task: ReturnType<Renderer["load"]> | undefined;
    import("./pdfRenderer").then(async (renderer) => {
      if (disposed) return;
      task = renderer.load();
      const pdf = await task.promise;
      if (!disposed) setDocument({ pdf, renderer });
    }).catch(() => {
      if (!disposed) setError(true);
    });
    return () => {
      disposed = true;
      void task?.destroy();
    };
  }, []);

  useEffect(() => {
    if (!document) return;
    let current = true;
    document.pdf.getPage(number).then(
      (next) => { if (current) setPage(next); },
      () => { if (current) setError(true); },
    );
    return () => { current = false; };
  }, [document, number]);

  useLayoutEffect(() => {
    if (expanded) dialog.current!.showModal();
    if (expanded || restore.current) expandButton.current?.focus({ preventScroll: true });
    const area = scroller.current!;
    const measure = () => {
      const style = getComputedStyle(area);
      setWidth(area.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(area);
    return () => observer.disconnect();
  }, [expanded]);

  // Use PDF points as the baseline so that 100% is the same size on every screen.
  const base = page?.getViewport({ scale: 1 });
  const scale = zoom ?? (base ? width / base.width : 1);
  useLayoutEffect(() => {
    if (!page || !document || scale <= 0 || error) return;
    const area = scroller.current!;
    if (restore.current) {
      area.scrollTo(previous.current.left, previous.current.top);
      restore.current = false;
    }
    const paint = new AbortController();
    document.renderer.paint(page, paper.current!, scale, paint.signal).then(
      () => { if (!paint.signal.aborted) setReady(true); },
      () => { if (!paint.signal.aborted) setError(true); },
    );
    return () => paint.abort();
  }, [document, page, scale, expanded, error]);

  function toggle() {
    const area = scroller.current!;
    if (expanded) {
      dialog.current!.close();
      setZoom(previous.current.zoom);
      restore.current = true;
    } else {
      previous.current = {
        left: area.scrollLeft, top: area.scrollTop,
        height: area.parentElement!.offsetHeight, zoom,
      };
      setZoom(null);
    }
    setExpanded(!expanded);
  }

  const pages = document?.pdf.numPages ?? 1;
  const reader = (
    <div className="pdf-reader">
      <div className="pdf-tools" role="group" aria-label="Résumé controls">
        <div className="page-count">
          {pages > 1 && <button disabled={number === 1} aria-label="Previous page"
            onClick={() => setNumber(number - 1)}><ChevronLeft /></button>}
          <span aria-live="polite">{document ? number + " / " + pages : "PDF"}</span>
          {pages > 1 && <button disabled={number === pages} aria-label="Next page"
            onClick={() => setNumber(number + 1)}><ChevronRight /></button>}
        </div>
        <div className="zoom-tools">
          <button disabled={!ready || scale <= .25 || error} aria-label="Zoom out" title="Zoom out"
            onClick={() => setZoom(Math.max(.25, scale / 1.25))}><Minus /></button>
          <output aria-label="Zoom level">{page ? Math.round(scale * 100) + "%" : "—"}</output>
          <button disabled={!ready || scale >= 4 || error} aria-label="Zoom in" title="Zoom in"
            onClick={() => setZoom(Math.min(4, scale * 1.25))}><Plus /></button>
        </div>
        <button disabled={!ready || error} aria-label="Fit width" title="Fit width" aria-pressed={zoom === null}
          onClick={() => setZoom(null)}><MoveHorizontal /><span>Fit width</span></button>
        <button ref={expandButton} disabled={!expanded && (!ready || error)}
          aria-label={expanded ? "Exit expanded view" : "Expand résumé"}
          title={expanded ? "Exit expanded view" : "Expand résumé"}
          onClick={toggle}>{expanded ? <Minimize /> : <Maximize />}</button>
      </div>
      <div ref={scroller} className="pdf-scroll" role="region" aria-label="Résumé document" tabIndex={0}>
        {error ? <p role="alert">The preview couldn’t load. <a href="/resume.pdf">Open the PDF directly</a> or use Download to save a copy.</p>
          : <>
            {!ready && <p role="status">Loading résumé…</p>}
            <div ref={paper} className="pdf-paper" style={base ? {
              width: base.width * scale, height: base.height * scale,
            } : undefined} />
          </>}
      </div>
    </div>
  );

  return expanded ? (
    <div style={{ height: previous.current.height }}>
      <dialog ref={dialog} className="pdf-dialog" aria-label="Expanded résumé"
        onCancel={e => { e.preventDefault(); toggle(); }}>
        {reader}
      </dialog>
    </div>
  ) : reader;
}
