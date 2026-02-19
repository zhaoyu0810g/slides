import { memo, useState, useRef, useEffect, useCallback, useMemo } from "react";
import { injectInteraction } from "../slideInteraction";

const SLIDE_W = 1280;
const SLIDE_H = 720;

export const SlideViewer = memo<{
  slide: { id: string; content: string; title: string } | undefined;
  dark?: boolean;
  editable?: boolean;
  iframeRef?: React.Ref<HTMLIFrameElement>;
}>(({ slide, dark, editable, iframeRef }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  const recalc = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    const sx = el.clientWidth / SLIDE_W;
    const sy = el.clientHeight / SLIDE_H;
    setScale(Math.min(sx, sy));
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    recalc();
    const ro = new ResizeObserver(recalc);
    ro.observe(el);
    return () => ro.disconnect();
  }, [recalc]);

  const srcDoc = useMemo(() => {
    if (!slide) return "";
    return editable ? injectInteraction(slide.content) : slide.content;
  }, [slide, editable]);

  return (
    <div
      ref={containerRef}
      className={`flex-1 flex items-center justify-center overflow-hidden p-4 ${dark ? "bg-black" : "bg-muted/50"}`}
    >
      {slide && (
        <div
          className="relative bg-white shadow-lg overflow-hidden"
          style={{
            width: SLIDE_W * scale,
            height: SLIDE_H * scale,
          }}
        >
          <iframe
            ref={iframeRef}
            key={slide.id}
            srcDoc={srcDoc}
            className="border-none"
            style={{
              width: SLIDE_W,
              height: SLIDE_H,
              transform: `scale(${scale})`,
              transformOrigin: "top left",
            }}
            title={slide.title}
          />
        </div>
      )}
    </div>
  );
});
SlideViewer.displayName = "SlideViewer";
