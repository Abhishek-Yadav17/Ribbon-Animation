import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const FRAME_COUNT = 210;
const SCROLL_PER_FRAME = 40;
const FRAME_WINDOW = 10;
const PARALLEL_DOWNLOADS = 6;
const FRAME_VERSION = 3;

const frameUrl = (index) =>
  `${import.meta.env.BASE_URL}frames/frame_${String(index + 1).padStart(4, "0")}.webp?v=${FRAME_VERSION}`;

const blobCache = new Array(FRAME_COUNT).fill(null);
const listeners = new Set();
let downloadStarted = false;

function downloadAllFrames() {
  if (downloadStarted) return;
  downloadStarted = true;
  let next = 0;

  async function worker() {
    while (next < FRAME_COUNT) {
      const index = next++;
      try {
        const response = await fetch(frameUrl(index), { cache: "force-cache" });
        if (!response.ok) throw new Error(`Could not load frame ${index + 1}`);
        blobCache[index] = await response.blob();
      } catch (error) {
        console.error(error);
      }
      listeners.forEach((listener) => listener(index));
    }
  }

  for (let i = 0; i < PARALLEL_DOWNLOADS; i++) worker();
}

const countLoaded = () => blobCache.filter(Boolean).length;

export default function FrameSequence() {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const contextRef = useRef(null);
  const barRef = useRef(null);
  const framesRef = useRef(new Map());
  const pendingRef = useRef(new Set());
  const shownRef = useRef(-1);
  const targetRef = useRef(0);
  const disposedRef = useRef(false);
  const [loadedCount, setLoadedCount] = useState(countLoaded);

  function drawFrame(index) {
    const canvas = canvasRef.current;
    if (!canvas || index < 0) return;

    let frame = null;
    for (let offset = 0; offset <= FRAME_WINDOW && !frame; offset++) {
      frame =
        framesRef.current.get(index - offset) ||
        framesRef.current.get(index + offset) ||
        null;
    }
    if (!frame) return;

    if (!contextRef.current) {
      contextRef.current = canvas.getContext("2d", { alpha: false });
    }

    const scale = Math.max(canvas.width / frame.width, canvas.height / frame.height);
    const width = frame.width * scale;
    const height = frame.height * scale;

    contextRef.current.drawImage(
      frame,
      (canvas.width - width) / 2,
      (canvas.height - height) / 2,
      width,
      height
    );
    shownRef.current = index;
  }

  function decodeFrame(index) {
    if (index < 0 || index >= FRAME_COUNT) return;
    if (framesRef.current.has(index) || pendingRef.current.has(index)) return;
    const blob = blobCache[index];
    if (!blob) return;

    pendingRef.current.add(index);
    createImageBitmap(blob)
      .then((bitmap) => {
        pendingRef.current.delete(index);
        const tooFar = Math.abs(index - targetRef.current) > FRAME_WINDOW;
        if (disposedRef.current || tooFar || framesRef.current.has(index)) {
          bitmap.close();
          return;
        }
        framesRef.current.set(index, bitmap);
        if (index === targetRef.current) drawFrame(index);
      })
      .catch((error) => {
        pendingRef.current.delete(index);
        console.error(error);
      });
  }

  function requestWindow(index) {
    targetRef.current = index;

    for (const [cachedIndex, bitmap] of framesRef.current) {
      if (Math.abs(cachedIndex - index) > FRAME_WINDOW) {
        bitmap.close();
        framesRef.current.delete(cachedIndex);
      }
    }

    for (let offset = 0; offset <= FRAME_WINDOW; offset++) {
      decodeFrame(index + offset);
      decodeFrame(index - offset);
    }

    drawFrame(index);
  }

  useEffect(() => {
    disposedRef.current = false;

    const onFrameDownloaded = (index) => {
      setLoadedCount(countLoaded());
      if (Math.abs(index - targetRef.current) <= FRAME_WINDOW) {
        decodeFrame(index);
        if (index === targetRef.current) drawFrame(index);
      }
    };

    listeners.add(onFrameDownloaded);
    downloadAllFrames();
    setLoadedCount(countLoaded());
    requestWindow(0);

    return () => {
      disposedRef.current = true;
      listeners.delete(onFrameDownloaded);
      for (const bitmap of framesRef.current.values()) bitmap.close();
      framesRef.current.clear();
      pendingRef.current.clear();
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const resize = () => {
      canvas.width = canvas.clientWidth;
      canvas.height = canvas.clientHeight;
      drawFrame(shownRef.current);
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const position = { target: 0, current: 0 };
    let lastRequested = -1;

    const trigger = ScrollTrigger.create({
      trigger: sectionRef.current,
      start: "top top",
      end: `+=${FRAME_COUNT * SCROLL_PER_FRAME}`,
      pin: true,
      onUpdate: (self) => {
        position.target = self.progress * (FRAME_COUNT - 1);
      },
    });

    function tick(_time, deltaTime) {
      const diff = position.target - position.current;
      if (Math.abs(diff) >= 0.01) {
        position.current += diff * (1 - Math.exp(-deltaTime / 60));
      }

      const index = Math.round(position.current);
      if (index !== lastRequested) {
        lastRequested = index;
        requestWindow(index);
      }
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${position.current / (FRAME_COUNT - 1)})`;
      }
    }

    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      trigger.kill();
    };
  }, []);

  const allLoaded = loadedCount >= FRAME_COUNT;

  return (
    <section
      ref={sectionRef}
      className="relative h-screen w-full overflow-hidden bg-white text-ink"
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 block h-full w-full"
        aria-label="Video frames controlled by scrolling"
      />

      {!allLoaded && (
        <div className="absolute bottom-6 right-6 z-[2] rounded-full bg-white/90 px-4 py-2 text-sm text-muted shadow-card">
          Loading frames {Math.round((loadedCount / FRAME_COUNT) * 100)}%
        </div>
      )}
    </section>
  );
}