"use client";

import { useEffect, useRef } from "react";
import { startTiles } from "../lib/tile-engine";

/** The fixed canvas behind the homepage. Sections steer it with data-scene. */
export default function TileStage() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = document.createElement("canvas");
    host.current!.append(canvas);
    const family = getComputedStyle(document.body).fontFamily;
    const stop = startTiles(canvas, family);
    // Without WebGL the plain screenshots in each section take over.
    document.documentElement.dataset.tiles = stop ? "on" : "off";
    return () => {
      stop?.();
      canvas.getContext("webgl2")?.getExtension("WEBGL_lose_context")?.loseContext();
      canvas.remove();
      delete document.documentElement.dataset.tiles;
    };
  }, []);

  return <div ref={host} className="stage" aria-hidden="true" />;
}
