"use client";

import React, { useEffect, useState } from "react";

export function CustomCursor() {
  const [position, setPosition] = useState({ x: -100, y: -100 });
  const [trailingPos, setTrailingPos] = useState({ x: -100, y: -100 });
  const [isHovering, setIsHovering] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  useEffect(() => {
    // Disable on touch devices
    if (window.matchMedia("(pointer: coarse)").matches || "ontouchstart" in window) {
      setIsTouchDevice(true);
      return;
    }

    const handleMouseMove = (e: MouseEvent) => {
      setPosition({ x: e.clientX, y: e.clientY });
      if (!isVisible) setIsVisible(true);

      const target = e.target as HTMLElement | null;
      if (
        target?.closest("button") ||
        target?.closest("a") ||
        target?.closest("[data-magnetic]") ||
        target?.closest(".cursor-pointer") ||
        target?.tagName === "INPUT" ||
        target?.tagName === "SELECT" ||
        target?.tagName === "TEXTAREA"
      ) {
        setIsHovering(true);
      } else {
        setIsHovering(false);
      }
    };

    const handleMouseLeave = () => setIsVisible(false);

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, [isVisible]);

  // Smooth trailing spring effect
  useEffect(() => {
    if (isTouchDevice) return;
    let animationFrameId: number;

    const animateTrailing = () => {
      setTrailingPos((prev) => {
        const dx = position.x - prev.x;
        const dy = position.y - prev.y;
        return {
          x: prev.x + dx * 0.18,
          y: prev.y + dy * 0.18,
        };
      });
      animationFrameId = requestAnimationFrame(animateTrailing);
    };

    animationFrameId = requestAnimationFrame(animateTrailing);
    return () => cancelAnimationFrame(animationFrameId);
  }, [position, isTouchDevice]);

  if (isTouchDevice || !isVisible) return null;

  return (
    <>
      {/* Central Diamond Dot */}
      <div
        className="fixed top-0 left-0 pointer-events-none z-9999 transform -translate-x-1/2 -translate-y-1/2 transition-transform duration-75"
        style={{
          transform: `translate3d(${position.x}px, ${position.y}px, 0)`,
        }}
      >
        <div
          className={`w-1.5 h-1.5 rounded-full bg-[#BFA77A] shadow-[0_0_8px_#BFA77A] transition-all duration-200 ${
            isHovering ? "scale-150 bg-white" : ""
          }`}
        />
      </div>

      {/* Trailing Aura Ring */}
      <div
        className="fixed top-0 left-0 pointer-events-none z-9998 transform -translate-x-1/2 -translate-y-1/2 will-change-transform"
        style={{
          transform: `translate3d(${trailingPos.x - (isHovering ? 24 : 16)}px, ${
            trailingPos.y - (isHovering ? 24 : 16)
          }px, 0)`,
          transition: "width 0.25s ease-out, height 0.25s ease-out, border-color 0.2s ease-out",
          width: isHovering ? 48 : 32,
          height: isHovering ? 48 : 32,
        }}
      >
        <div
          className={`w-full h-full rounded-full border transition-all duration-300 ${
            isHovering
              ? "border-[#BFA77A] bg-[#BFA77A]/10 scale-110"
              : "border-white/20 bg-transparent"
          }`}
        />
      </div>
    </>
  );
}

