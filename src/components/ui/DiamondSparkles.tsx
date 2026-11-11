"use client";

import React, { useEffect, useRef } from "react";

interface Sparkle {
  x: number;
  y: number;
  size: number;
  opacity: number;
  maxOpacity: number;
  speed: number;
  pulsingSpeed: number;
  angle: number;
}

export function DiamondSparkles({ density = 35 }: { density?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    const sparkles: Sparkle[] = [];
    for (let i = 0; i < density; i++) {
      sparkles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size: Math.random() * 2 + 0.5,
        opacity: Math.random() * 0.8,
        maxOpacity: Math.random() * 0.7 + 0.2,
        speed: Math.random() * 0.25 + 0.05,
        pulsingSpeed: Math.random() * 0.02 + 0.01,
        angle: Math.random() * Math.PI * 2,
      });
    }

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < sparkles.length; i++) {
        const s = sparkles[i];
        s.y -= s.speed;
        s.x += Math.sin(s.angle) * 0.2;
        s.angle += 0.01;
        s.opacity += s.pulsingSpeed;

        if (s.opacity > s.maxOpacity || s.opacity < 0.1) {
          s.pulsingSpeed = -s.pulsingSpeed;
        }

        if (s.y < -10) {
          s.y = height + 10;
          s.x = Math.random() * width;
        }

        // Draw diamond glint cross
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.fillStyle = `rgba(223, 204, 164, ${Math.max(0, s.opacity)})`;
        ctx.shadowColor = "#BFA77A";
        ctx.shadowBlur = 6;

        // Draw central sparkle dot
        ctx.beginPath();
        ctx.arc(0, 0, s.size, 0, Math.PI * 2);
        ctx.fill();

        // If bright enough, draw 4-point star rays
        if (s.opacity > 0.4) {
          ctx.strokeStyle = `rgba(255, 255, 255, ${s.opacity * 0.6})`;
          ctx.lineWidth = 0.6;
          const ray = s.size * 3.5;
          ctx.beginPath();
          ctx.moveTo(-ray, 0);
          ctx.lineTo(ray, 0);
          ctx.moveTo(0, -ray);
          ctx.lineTo(0, ray);
          ctx.stroke();
        }

        ctx.restore();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [density]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-1 opacity-70"
      aria-hidden="true"
    />
  );
}

