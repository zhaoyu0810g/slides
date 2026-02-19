import {
  memo,
  useState,
  useMemo,
  useRef,
  useEffect,
  useCallback,
} from "react";
import { SlidesHeader } from "./components/SlidesHeader";
import { SlideViewer } from "./components/SlideViewer";
import { SpeakerNotes } from "./components/SpeakerNotes";

interface SlideFile {
  id: string;
  content: string;
  note?: string;
}

interface SlideOutline {
  id: string;
  title: string;
}

interface SlidesData {
  title: string;
  slide_ids: string[];
  files: SlideFile[];
  outline: SlideOutline[];
  images: Record<string, string>;
}

export const SimpleSlides = memo<{
  data: SlidesData;
  onClose?: () => void;
}>(({ data, onClose }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [presenting, setPresenting] = useState(false);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const presentRef = useRef<HTMLDivElement>(null);
  const thumbRefs = useRef<Map<number, HTMLButtonElement>>(new Map());
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const handler = (e: MessageEvent) => {
      if (e.data?.type === "slide-undo-state") {
        setCanUndo(e.data.canUndo);
        setCanRedo(e.data.canRedo);
      }
    };
    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
  }, []);

  const handleUndo = useCallback(() => {
    iframeRef.current?.contentWindow?.postMessage({ type: "slide-undo" }, "*");
  }, []);

  const handleRedo = useCallback(() => {
    iframeRef.current?.contentWindow?.postMessage({ type: "slide-redo" }, "*");
  }, []);

  useEffect(() => {
    const el = thumbRefs.current.get(activeIndex);
    el?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [activeIndex]);

  const slides = useMemo(
    () =>
      data.slide_ids.map((id) => {
        const file = data.files.find((f) => f.id === id);
        const outline = data.outline.find((o) => o.id === id);
        return {
          id,
          content: file?.content ?? "",
          title: outline?.title ?? id,
          thumbnail: data.images[id],
          note: file?.note ?? "",
        };
      }),
    [data]
  );

  const enterFullscreen = useCallback((fromIndex: number) => {
    setActiveIndex(fromIndex);
    presentRef.current?.requestFullscreen?.().then(() => {
      setPresenting(true);
    });
  }, []);

  const handlePresenterView = useCallback(() => {
    enterFullscreen(activeIndex);
  }, [enterFullscreen, activeIndex]);

  const handleStartFromBeginning = useCallback(() => {
    enterFullscreen(0);
  }, [enterFullscreen]);

  const handleStartFromCurrent = useCallback(() => {
    enterFullscreen(activeIndex);
  }, [enterFullscreen, activeIndex]);

  useEffect(() => {
    const onFullscreenChange = () => {
      if (!document.fullscreenElement) {
        setPresenting(false);
      }
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () =>
      document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !presenting) {
        onClose?.();
      } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
        e.preventDefault();
        setActiveIndex((prev) => Math.max(0, prev - 1));
      } else if (e.key === "ArrowDown" || e.key === "ArrowRight") {
        e.preventDefault();
        setActiveIndex((prev) => Math.min(slides.length - 1, prev + 1));
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [slides.length, onClose, presenting]);

  const activeSlide = slides[activeIndex];

  return (
    <div className="fixed inset-0 z-[100] overflow-hidden flex flex-col h-full w-full bg-background">
      <SlidesHeader
        title={data.title}
        onClose={onClose}
        onPresenterView={handlePresenterView}
        onStartFromBeginning={handleStartFromBeginning}
        onStartFromCurrent={handleStartFromCurrent}
        onUndo={handleUndo}
        onRedo={handleRedo}
        canUndo={canUndo}
        canRedo={canRedo}
      />

      {/* Body */}
      <div className="flex flex-1 min-h-0">
        {/* Left nav - slide thumbnails */}
        <div className="w-[200px] shrink-0 border-r border-border overflow-y-auto bg-muted/30 py-3 px-3 space-y-2">
          {slides.map((slide, index) => (
            <button
              key={slide.id}
              ref={(el) => {
                if (el) thumbRefs.current.set(index, el);
                else thumbRefs.current.delete(index);
              }}
              onClick={() => setActiveIndex(index)}
              className={`w-full rounded-md overflow-hidden transition-all ${
                index === activeIndex
                  ? "ring-2 ring-blue-500"
                  : "ring-1 ring-border hover:ring-blue-300"
              }`}
            >
              <div className="aspect-video w-full bg-[#E8E8E8] overflow-hidden">
                {slide.thumbnail ? (
                  <img
                    src={slide.thumbnail}
                    alt={slide.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <iframe
                    srcDoc={slide.content}
                    className="w-[1280px] h-[720px] border-none pointer-events-none select-none"
                    style={{
                      transform: "scale(0.128)",
                      transformOrigin: "top left",
                    }}
                    tabIndex={-1}
                    title={slide.title}
                  />
                )}
              </div>
              <div className="py-1 text-xs text-muted-foreground">
                {index + 1}
              </div>
            </button>
          ))}
        </div>

        {/* Right - slide + notes */}
        <div className="flex-1 flex flex-col min-w-0">
          <SlideViewer slide={activeSlide} editable iframeRef={iframeRef} />
          <SpeakerNotes note={activeSlide?.note ?? ""} />
        </div>
      </div>

      {/* Presentation mode overlay (used for browser fullscreen) */}
      <div
        ref={presentRef}
        className={presenting ? "flex items-center justify-center bg-black" : "hidden"}
        style={presenting ? { width: "100vw", height: "100vh" } : undefined}
      >
        {presenting && activeSlide && (
          <SlideViewer slide={activeSlide} dark />
        )}
      </div>
    </div>
  );
});
SimpleSlides.displayName = "SimpleSlides";
