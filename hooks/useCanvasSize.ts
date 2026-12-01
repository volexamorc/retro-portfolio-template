"use client";

import { useEffect, useState } from "react";

type Size = { width: number; height: number };

// the folder area grows with the screen width, so icons never crowd together
function computeSize(): Size {
  const w = window.innerWidth;
  if (w < 480) return { width: 260, height: 320 };
  if (w < 900) return { width: 340, height: 380 };
  return { width: 480, height: 420 };
}

export function useCanvasSize(): Size {
  const [canvas, setCanvas] = useState<Size>({ width: 280, height: 280 });

  useEffect(() => {
    const apply = () => setCanvas(computeSize());
    apply();
    window.addEventListener("resize", apply);
    return () => window.removeEventListener("resize", apply);
  }, []);

  return canvas;
}
