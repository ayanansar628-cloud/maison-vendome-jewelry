"use client";

import React, { useEffect } from "react";
import { ZoomIn, ZoomOut, RotateCcw, Maximize2 } from "lucide-react";
import { usePinchZoom } from "@/hooks/usePinchZoom";

interface ZoomableImageBoxProps {
  src: string;
  fallbackSrc?: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  resetKey?: string | number;
  onExpandClick?: () => void;
  showControls?: boolean;
  onTouchSwipeLeft?: () => void;
  onTouchSwipeRight?: () => void;
}

/**
 * Isolated image container supporting 2-finger pinch-zoom, double-tap zoom,
 * pan-within-bounds, and explicit +/- zoom buttons without scaling the page.
 */
export function ZoomableImageBox({
  src,
  fallbackSrc = "/images/collections/cat-rings.jpg",
  alt,
  className = "",
  imgClassName = "object-cover object-center",
  resetKey,
  onExpandClick,
  showControls = true,
  onTouchSwipeLeft,
  onTouchSwipeRight,
}: ZoomableImageBoxProps) {
  const {
    containerRef,
    scale,
    pan,
    isZoomed,
    didGestureMove,
    resetZoom,
    zoomTo,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
  } = usePinchZoom(3.5);

  const [imgSrc, setImgSrc] = React.useState(src || fallbackSrc);
  const swipeStartX = React.useRef<number | null>(null);
  const lastTapTime = React.useRef<number>(0);

  useEffect(() => {
    setImgSrc(src || fallbackSrc);
  }, [src, fallbackSrc]);

  useEffect(() => {
    resetZoom();
  }, [resetKey, src, resetZoom]);

  const onBoxTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1 && !isZoomed) {
      swipeStartX.current = e.touches[0].clientX;
    } else {
      swipeStartX.current = null;
    }
    handleTouchStart(e);
  };

  const onBoxTouchEnd = (e: React.TouchEvent) => {
    if (swipeStartX.current !== null && !isZoomed && e.changedTouches.length === 1 && !didGestureMove.current) {
      const dist = swipeStartX.current - e.changedTouches[0].clientX;
      if (dist > 45 && onTouchSwipeLeft) {
        onTouchSwipeLeft();
      } else if (dist < -45 && onTouchSwipeRight) {
        onTouchSwipeRight();
      }
    }
    swipeStartX.current = null;
    handleTouchEnd(e);
  };

  const handleBoxClick = (e: React.MouseEvent) => {
    if (didGestureMove.current) return;
    const now = Date.now();
    if (now - lastTapTime.current < 260) {
      // Double-tap toggles 2.2x zoom inside the box
      lastTapTime.current = 0;
      if (isZoomed) {
        resetZoom();
      } else {
        zoomTo(2.2);
      }
      return;
    }
    lastTapTime.current = now;
    if (!isZoomed && onExpandClick) {
      onExpandClick();
    }
  };

  return (
    <div
      ref={containerRef}
      data-zoom-box="true"
      onTouchStart={onBoxTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={onBoxTouchEnd}
      onClick={handleBoxClick}
      style={{ touchAction: isZoomed ? "none" : "pan-y" }}
      className={`relative overflow-hidden select-none ${className}`}
    >
      <img
        src={imgSrc}
        alt={alt}
        draggable={false}
        onError={() => {
          if (imgSrc !== fallbackSrc) setImgSrc(fallbackSrc);
        }}
        style={{
          transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${scale})`,
          transformOrigin: "center center",
          transition: didGestureMove.current ? "none" : "transform 180ms ease-out",
        }}
        className={`w-full h-full block will-change-transform ${imgClassName}`}
      />

      {/* In-Box Zoom Controls (never triggers lightbox click) */}
      {showControls && (
        <div
          onClick={(e) => e.stopPropagation()}
          onTouchStart={(e) => e.stopPropagation()}
          className="absolute bottom-3 right-3 z-20 flex items-center gap-1.5"
        >
          <div className="flex items-center gap-1 px-1.5 py-1 rounded-full bg-black/75 border border-white/20 backdrop-blur-md shadow-lg">
            <button
              type="button"
              onClick={() => zoomTo(scale - 0.5)}
              disabled={scale <= 1}
              aria-label="Zoom out"
              className="p-1.5 rounded-full text-white/80 hover:text-white disabled:opacity-35 cursor-pointer"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[10px] font-mono text-white/80 min-w-[30px] text-center">
              {scale.toFixed(1)}x
            </span>
            <button
              type="button"
              onClick={() => zoomTo(scale + 0.5)}
              disabled={scale >= 3.5}
              aria-label="Zoom in"
              className="p-1.5 rounded-full text-white/80 hover:text-white disabled:opacity-35 cursor-pointer"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            {isZoomed && (
              <button
                type="button"
                onClick={resetZoom}
                aria-label="Reset zoom"
                className="p-1.5 rounded-full text-amber-300 hover:text-amber-200 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {onExpandClick && (
            <button
              type="button"
              onClick={onExpandClick}
              aria-label="Open full-screen preview"
              title="Open full-screen preview"
              className="p-2 rounded-full bg-black/75 hover:bg-black text-white border border-white/20 backdrop-blur-md shadow-lg cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5 text-[#BFC3C8]" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
