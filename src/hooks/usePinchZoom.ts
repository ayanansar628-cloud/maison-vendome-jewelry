"use client";

import React, { useState, useRef, useCallback } from "react";

interface PanOffset {
  x: number;
  y: number;
}

function getTouchDistance(touches: React.TouchList): number {
  const dx = touches[0].clientX - touches[1].clientX;
  const dy = touches[0].clientY - touches[1].clientY;
  return Math.hypot(dx, dy);
}

/**
 * Provides bounded in-box pinch-to-zoom, 1-finger pan while zoomed, and reset helpers
 * without zooming the surrounding webpage.
 */
export function usePinchZoom(maxScale = 3.5) {
  const [scale, setScale] = useState(1);
  const [pan, setPan] = useState<PanOffset>({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  const pinchStartDist = useRef<number | null>(null);
  const pinchStartScale = useRef<number>(1);
  const panStart = useRef<{ x: number; y: number; origX: number; origY: number } | null>(null);
  const didGestureMove = useRef<boolean>(false);

  const clampPan = useCallback((nextX: number, nextY: number, activeScale: number): PanOffset => {
    if (activeScale <= 1.02 || !containerRef.current) {
      return { x: 0, y: 0 };
    }
    const rect = containerRef.current.getBoundingClientRect();
    const maxX = ((activeScale - 1) * rect.width) / 2;
    const maxY = ((activeScale - 1) * rect.height) / 2;
    return {
      x: Math.max(-maxX, Math.min(maxX, nextX)),
      y: Math.max(-maxY, Math.min(maxY, nextY)),
    };
  }, []);

  const resetZoom = useCallback(() => {
    setScale(1);
    setPan({ x: 0, y: 0 });
  }, []);

  const zoomTo = useCallback(
    (nextScale: number) => {
      const clamped = Math.max(1, Math.min(maxScale, Number(nextScale.toFixed(2))));
      setScale(clamped);
      setPan((prev) => clampPan(prev.x, prev.y, clamped));
    },
    [maxScale, clampPan]
  );

  const handleTouchStart = useCallback(
    (e: React.TouchEvent) => {
      didGestureMove.current = false;
      if (e.touches.length === 2) {
        pinchStartDist.current = getTouchDistance(e.touches);
        pinchStartScale.current = scale;
        panStart.current = null;
      } else if (e.touches.length === 1 && scale > 1.02) {
        panStart.current = {
          x: e.touches[0].clientX,
          y: e.touches[0].clientY,
          origX: pan.x,
          origY: pan.y,
        };
      }
    },
    [scale, pan]
  );

  const handleTouchMove = useCallback(
    (e: React.TouchEvent) => {
      if (e.touches.length === 2 && pinchStartDist.current) {
        e.stopPropagation();
        didGestureMove.current = true;
        const dist = getTouchDistance(e.touches);
        const ratio = dist / pinchStartDist.current;
        const nextScale = Math.max(1, Math.min(maxScale, pinchStartScale.current * ratio));
        setScale(nextScale);
        setPan((prev) => clampPan(prev.x, prev.y, nextScale));
      } else if (e.touches.length === 1 && panStart.current && scale > 1.02) {
        e.stopPropagation();
        didGestureMove.current = true;
        const dx = e.touches[0].clientX - panStart.current.x;
        const dy = e.touches[0].clientY - panStart.current.y;
        setPan(clampPan(panStart.current.origX + dx, panStart.current.origY + dy, scale));
      }
    },
    [scale, maxScale, clampPan]
  );

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      if (e.touches.length < 2) {
        pinchStartDist.current = null;
      }
      if (e.touches.length === 0) {
        panStart.current = null;
        if (scale < 1.08) {
          resetZoom();
        }
      }
    },
    [scale, resetZoom]
  );

  return {
    containerRef,
    scale,
    pan,
    isZoomed: scale > 1.02,
    didGestureMove,
    resetZoom,
    zoomTo,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
  };
}
