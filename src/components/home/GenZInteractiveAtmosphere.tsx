"use client";

import React, { useEffect, useRef, useState } from "react";

interface FloatingOrb {
  id: number;
  baseX: number;
  baseY: number;
  size: number;
  type: "glass" | "silver" | "diamond";
  floatSpeed: number;
  floatOffset: number;
  parallaxFactor: number;
}

export function GenZInteractiveAtmosphere() {
  const [mousePos, setMousePos] = useState({ x: -100, y: -100 });
  const [cursorPos, setCursorPos] = useState({ x: -100, y: -100 });
  const [isPointer, setIsPointer] = useState(false);
  const [isTouch, setIsTouch] = useState(false);
  const animFrameRef = useRef<number | null>(null);

  // 12 carefully balanced floating objects in 3D depth
  const [orbs] = useState<FloatingOrb[]>([
    { id: 1, baseX: 12, baseY: 18, size: 28, type: "silver", floatSpeed: 4.2, floatOffset: 0, parallaxFactor: 24 },
    { id: 2, baseX: 88, baseY: 24, size: 36, type: "glass", floatSpeed: 5.1, floatOffset: 1.5, parallaxFactor: 32 },
    { id: 3, baseX: 8, baseY: 52, size: 20, type: "diamond", floatSpeed: 3.8, floatOffset: 0.8, parallaxFactor: 18 },
    { id: 4, baseX: 92, baseY: 68, size: 32, type: "silver", floatSpeed: 4.7, floatOffset: 2.1, parallaxFactor: 28 },
    { id: 5, baseX: 18, baseY: 85, size: 40, type: "glass", floatSpeed: 6.0, floatOffset: 3.2, parallaxFactor: 36 },
    { id: 6, baseX: 84, baseY: 92, size: 22, type: "silver", floatSpeed: 4.0, floatOffset: 1.0, parallaxFactor: 20 },
    { id: 7, baseX: 5, baseY: 35, size: 16, type: "diamond", floatSpeed: 3.5, floatOffset: 2.5, parallaxFactor: 15 },
    { id: 8, baseX: 95, baseY: 42, size: 24, type: "glass", floatSpeed: 4.8, floatOffset: 0.5, parallaxFactor: 22 },
  ]);

  useEffect(() => {
    // Detect touch devices
    if ("ontouchstart" in window || navigator.maxTouchPoints > 0) {
      setIsTouch(true);
      return;
    }

    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });

      // Check if hovering over clickable element
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "BUTTON" ||
          target.tagName === "A" ||
          target.closest("button") ||
          target.closest("a") ||
          target.getAttribute("role") === "button")
      ) {
        setIsPointer(true);
      } else {
        setIsPointer(false);
      }
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });

    // Smooth spring interpolation for cursor aura
    let currentX = window.innerWidth / 2;
    let currentY = window.innerHeight / 2;

    const smoothCursor = () => {
      currentX += (mousePos.x - currentX) * 0.18;
      currentY += (mousePos.y - currentY) * 0.18;
      setCursorPos({ x: currentX, y: currentY });
      animFrameRef.current = requestAnimationFrame(smoothCursor);
    };

    animFrameRef.current = requestAnimationFrame(smoothCursor);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [mousePos.x, mousePos.y]);

  return (
    <div className="fixed inset-0 pointer-events-none z-30 overflow-hidden select-none">
      {/* 
        GEN-Z INTERACTIVE MOUSE FOLLOWER LIGHT AURA (Desktop only)
      */}
      {!isTouch && cursorPos.x > 0 && (
        <>
          {/* Ambient Specular Halo */}
          <div
            className="absolute rounded-full pointer-events-none transition-transform ease-out duration-75 mix-blend-screen"
            style={{
              left: `${cursorPos.x}px`,
              top: `${cursorPos.y}px`,
              width: isPointer ? "180px" : "120px",
              height: isPointer ? "180px" : "120px",
              transform: "translate(-50%, -50%)",
              background:
                "radial-gradient(circle, rgba(255,255,255,0.12) 0%, rgba(191,195,200,0.05) 45%, transparent 70%)",
              filter: "blur(8px)",
              transition: "width 0.3s ease, height 0.3s ease",
            }}
          />

          {/* Precision Micro-Ring Core */}
          <div
            className="absolute rounded-full pointer-events-none transition-all duration-150 ease-out border"
            style={{
              left: `${cursorPos.x}px`,
              top: `${cursorPos.y}px`,
              width: isPointer ? "36px" : "16px",
              height: isPointer ? "36px" : "16px",
              transform: "translate(-50%, -50%)",
              borderColor: isPointer ? "rgba(255,255,255,0.7)" : "rgba(191,195,200,0.4)",
              backgroundColor: isPointer ? "rgba(255,255,255,0.1)" : "transparent",
              boxShadow: isPointer ? "0 0 15px rgba(255,255,255,0.6)" : "0 0 6px rgba(191,195,200,0.4)",
            }}
          />
        </>
      )}

      {/* 
        FLOATING GLOSSY BUBBLES & METALLIC SILVER SPHERES (Interactive 3D Depth)
      */}
      {orbs.map((orb) => {
        // Calculate mouse parallax offset (magnetic deflection)
        const mouseNormX = (mousePos.x / (typeof window !== "undefined" ? window.innerWidth : 1920) - 0.5) * 2;
        const mouseNormY = (mousePos.y / (typeof window !== "undefined" ? window.innerHeight : 1080) - 0.5) * 2;

        const offsetX = isTouch ? 0 : mouseNormX * orb.parallaxFactor;
        const offsetY = isTouch ? 0 : mouseNormY * orb.parallaxFactor;

        return (
          <div
            key={orb.id}
            className="absolute pointer-events-none transition-transform duration-700 ease-out will-change-transform"
            style={{
              left: `${orb.baseX}%`,
              top: `${orb.baseY}%`,
              width: `${orb.size}px`,
              height: `${orb.size}px`,
              transform: `translate3d(${offsetX}px, ${offsetY}px, 0)`,
              animation: `floatOrb${orb.id % 3} ${orb.floatSpeed}s ease-in-out infinite ${orb.floatOffset}s`,
            }}
          >
            {orb.type === "silver" && (
              <div
                className="w-full h-full rounded-full"
                style={{
                  background:
                    "radial-gradient(circle at 32% 28%, #ffffff 0%, #D8DCE2 25%, #BFC3C8 55%, #3a3a40 85%, #050508 100%)",
                  boxShadow:
                    "0 10px 25px rgba(0,0,0,0.8), inset -2px -2px 4px rgba(0,0,0,0.9), inset 2px 2px 4px rgba(255,255,255,0.9), 0 0 15px rgba(191,195,200,0.4)",
                }}
              />
            )}

            {orb.type === "glass" && (
              <div
                className="w-full h-full rounded-full border border-white/30 backdrop-blur-md"
                style={{
                  background:
                    "radial-gradient(circle at 30% 30%, rgba(255,255,255,0.35) 0%, rgba(255,255,255,0.08) 50%, rgba(0,0,0,0.4) 100%)",
                  boxShadow:
                    "0 8px 30px rgba(0,0,0,0.6), inset 0 1px 2px rgba(255,255,255,0.8), inset 0 -1px 2px rgba(0,0,0,0.8)",
                }}
              >
                {/* Internal Specular Bevel Highlight */}
                <div className="absolute top-1 left-2 w-2 h-1 rounded-full bg-white/70 blur-[0.5px]" />
              </div>
            )}

            {orb.type === "diamond" && (
              <div className="w-full h-full relative flex items-center justify-center">
                {/* 4-Point Prismatic Diamond Star */}
                <div
                  className="w-full h-full rotate-45 border border-white/60 bg-white/20 backdrop-blur-sm animate-pulse"
                  style={{
                    boxShadow: "0 0 12px rgba(255,255,255,0.7), inset 0 0 4px rgba(255,255,255,0.8)",
                  }}
                />
                <div className="absolute w-1.5 h-1.5 rounded-full bg-white blur-[0.5px] shadow-[0_0_8px_#ffffff]" />
              </div>
            )}
          </div>
        );
      })}

      <style jsx>{`
        @keyframes floatOrb0 {
          0%, 100% {
            transform: translateY(0px) rotate(0deg);
          }
          50% {
            transform: translateY(-16px) rotate(8deg);
          }
        }
        @keyframes floatOrb1 {
          0%, 100% {
            transform: translateY(0px) rotate(0deg);
          }
          50% {
            transform: translateY(-22px) rotate(-10deg);
          }
        }
        @keyframes floatOrb2 {
          0%, 100% {
            transform: translateY(0px) rotate(0deg);
          }
          50% {
            transform: translateY(-12px) rotate(6deg);
          }
        }
      `}</style>
    </div>
  );
}
