"use client";
import { useEffect, useRef } from "react";

// The CSS image covers the first paint. Maintain the same crop as the
// perspective plane resizes, including on displays without WebGL.
export default function Bridge() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current!,
      ctx = el.getContext("2d");
    if (!ctx) return;
    const plate = new Image();
    function render() {
      if (!el.clientWidth || !plate.naturalWidth || !ctx) return;
      const dpr = Math.min(devicePixelRatio, 1.6);
      const w = (el.width = el.clientWidth * dpr),
        h = (el.height = el.clientHeight * dpr);
      const ratio = Math.max(w / plate.width, h / plate.height);
      ctx.drawImage(
        plate,
        (w - plate.width * ratio) / 2,
        (h - plate.height * ratio) / 2,
        plate.width * ratio,
        plate.height * ratio,
      );
    }
    plate.onload = render;
    plate.src = "/viaduct.webp";
    const observer = new ResizeObserver(render);
    observer.observe(el);
    return () => {
      observer.disconnect();
      plate.onload = null;
    };
  }, []);
  return (
    <canvas
      ref={ref}
      role="img"
      aria-label="A solitary walker crossing a sunlit travertine viaduct"
    />
  );
}
