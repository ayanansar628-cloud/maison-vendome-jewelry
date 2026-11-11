"use client";

import React, { useRef, useState, useEffect } from "react";
import Image from "next/image";
import { Volume2, VolumeX, Play, Pause } from "lucide-react";

interface LuxuryVideoProps {
  desktopSrc: string;
  mobileSrc?: string;
  webmSrc?: string;
  poster: string;
  mobilePoster?: string;
  alt?: string;
  className?: string;
  showControls?: boolean;
  priority?: boolean;
  overlayOpacity?: number;
}

export function LuxuryVideo({
  desktopSrc,
  mobileSrc,
  webmSrc,
  poster,
  mobilePoster,
  alt = "Haute Joaillerie Campaign",
  className = "",
  showControls = true,
  priority = true,
  overlayOpacity = 0.45,
}: LuxuryVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Intersection observer to pause when out of view
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            if (isPlaying) {
              video.play().catch(() => {});
            }
          } else {
            video.pause();
          }
        });
      },
      { threshold: 0.15 }
    );

    observer.observe(video);
    return () => observer.disconnect();
  }, [isPlaying]);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const currentPoster = isMobile && mobilePoster ? mobilePoster : poster;

  return (
    <div className={`relative w-full h-full overflow-hidden bg-[#050505] ${className}`}>
      {/* High-res poster displayed instantly while video loads or if error */}
      {(!isLoaded || hasError) && (
        <div className="absolute inset-0 z-0">
          <Image
            src={currentPoster}
            alt={alt}
            fill
            priority={priority}
            className="object-cover object-center transform scale-105 filter brightness-90 transition-opacity duration-1000"
            sizes="100vw"
          />
        </div>
      )}

      {/* HTML5 Cinematic Video with Responsive Sources */}
      {!hasError && (
        <video
          ref={videoRef}
          autoPlay
          muted
          loop
          playsInline
          poster={currentPoster}
          onCanPlay={() => setIsLoaded(true)}
          onError={() => setHasError(true)}
          className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-1000 z-1 ${
            isLoaded ? "opacity-100" : "opacity-0"
          }`}
        >
          {/* Mobile vertical cut */}
          {mobileSrc && (
            <source src={mobileSrc} media="(max-width: 767px)" type="video/mp4" />
          )}

          {/* WebM high efficiency desktop */}
          {webmSrc && <source src={webmSrc} type="video/webm" />}

          {/* Standard MP4 desktop fallback */}
          <source src={desktopSrc} type="video/mp4" />
        </video>
      )}

      {/* Luxury Cinematic Vignette & Dark Gradients */}
      <div
        className="absolute inset-0 pointer-events-none z-2"
        style={{
          background: `radial-gradient(ellipse at center, rgba(5,5,5,${overlayOpacity * 0.4}) 0%, rgba(5,5,5,${overlayOpacity}) 70%, rgba(5,5,5,0.95) 100%)`,
        }}
      />
      <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-[#050505] to-transparent pointer-events-none z-2" />
      <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#050505]/80 to-transparent pointer-events-none z-2" />

      {/* Discreet Luxury Controls */}
      {showControls && (
        <div className="absolute bottom-8 right-8 z-20 flex items-center gap-2">
          <button
            onClick={togglePlay}
            aria-label={isPlaying ? "Pause video" : "Play video"}
            className="p-2.5 rounded-full bg-black/40 hover:bg-black/80 backdrop-blur-md border border-white/10 hover:border-[#BFA77A]/50 text-white/70 hover:text-white transition-all duration-300"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
          </button>
          <button
            onClick={toggleMute}
            aria-label={isMuted ? "Unmute video" : "Mute video"}
            className="p-2.5 rounded-full bg-black/40 hover:bg-black/80 backdrop-blur-md border border-white/10 hover:border-[#BFA77A]/50 text-white/70 hover:text-white transition-all duration-300"
          >
            {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      )}
    </div>
  );
}

