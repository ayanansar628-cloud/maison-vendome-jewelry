"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import Image from "next/image";
import {
  X,
  Camera,
  RotateCcw,
  Sparkles,
  ShoppingBag,
  Sliders,
  Download,
  AlertCircle,
  SwitchCamera,
  Eye,
  Check,
  User,
  Upload,
} from "lucide-react";
import { useVirtualTryOn } from "@/context/VirtualTryOnContext";
import { useCart } from "@/context/CartContext";
import { useCurrency } from "@/context/CurrencyContext";

const MODEL_PREVIEWS = [
  { id: "fair", label: "Studio Fair", src: "/images/collections/cat-necklaces.jpg" },
  { id: "olive", label: "Studio Olive", src: "/images/collections/cat-earrings.jpg" },
  { id: "warm", label: "Studio Warm", src: "/images/collections/cat-bridal.jpg" },
  { id: "deep", label: "Studio Deep", src: "/images/collections/cat-diamonds.jpg" },
];

export function VirtualTryOnModal() {
  const { isOpen, product, closeTryOn } = useVirtualTryOn();
  const { addToCart } = useCart();
  const { formatPrice } = useCurrency();

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<"user" | "environment">("user");
  const [isInitializing, setIsInitializing] = useState(false);
  const [trackingStatus, setTrackingStatus] = useState<"searching" | "locked" | "manual">("searching");

  // Calibration fine-tuning offsets
  const [scaleAdjust, setScaleAdjust] = useState(1.0);
  const [offsetY, setOffsetY] = useState(0);
  const [offsetX, setOffsetX] = useState(0);
  const [rotationAdjust, setRotationAdjust] = useState(0);

  // Fallback mode state
  const [activeModelIndex, setActiveModelIndex] = useState(0);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);

  // Snapshot capture state
  const [snapshotUrl, setSnapshotUrl] = useState<string | null>(null);
  const [isAddedToBag, setIsAddedToBag] = useState(false);

  const jewelType = product?.tryOnType || (product?.category === "rings" ? "ring" : product?.category === "earrings" ? "earrings" : product?.category === "bracelets" || product?.category === "bangles" ? "bracelet" : "necklace");
  const jewelSrc = product?.tryOnAsset || product?.primaryImage || "";

  // Stop camera stream safely
  const stopCamera = useCallback(() => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }, []);

  // Start camera stream
  const startCamera = useCallback(async () => {
    setIsInitializing(true);
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode,
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current?.play();
          setCameraActive(true);
          setIsInitializing(false);
        };
      }
    } catch (err: unknown) {
      console.warn("Camera access denied or unavailable:", err);
      setCameraError(
        "Camera access not granted or unavailable on this device. You can use our Studio Model Preview or upload a photo below."
      );
      setIsInitializing(false);
      setCameraActive(false);
    }
  }, [facingMode]);

  useEffect(() => {
    if (isOpen) {
      startCamera();
      document.body.style.overflow = "hidden";
    } else {
      stopCamera();
      document.body.style.overflow = "auto";
      setSnapshotUrl(null);
    }
    return () => {
      stopCamera();
      document.body.style.overflow = "auto";
    };
  }, [isOpen, startCamera, stopCamera]);

  // Main Landmark Tracking & Canvas Render Loop
  useEffect(() => {
    if (!isOpen) return;

    let animId: number;
    let jewelImg: HTMLImageElement | null = null;

    if (jewelSrc) {
      jewelImg = new window.Image();
      jewelImg.src = jewelSrc;
      jewelImg.crossOrigin = "anonymous";
    }

    let landmarker: any = null;
    let isTaskVisionLoaded = false;

    // Dynamically load MediaPipe vision tasks in background
    const loadVision = async () => {
      try {
        const { FilesetResolver, FaceLandmarker, HandLandmarker } = await import(
          "@mediapipe/tasks-vision"
        );
        const wasmFileset = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
        );

        if (jewelType === "necklace" || jewelType === "earrings") {
          landmarker = await FaceLandmarker.createFromOptions(wasmFileset, {
            baseOptions: {
              modelAssetPath:
                "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
              delegate: "GPU",
            },
            runningMode: "VIDEO",
            numFaces: 1,
          });
        } else {
          landmarker = await HandLandmarker.createFromOptions(wasmFileset, {
            baseOptions: {
              modelAssetPath:
                "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
              delegate: "GPU",
            },
            runningMode: "VIDEO",
            numHands: 1,
          });
        }
        isTaskVisionLoaded = true;
      } catch (e) {
        console.warn("MediaPipe model loading fallback:", e);
        // Fallback to manual/calibrated anchor tracking
      }
    };

    loadVision();

    let lastVideoTime = -1;

    const render = () => {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const cw = canvas.width = canvas.clientWidth || 640;
      const ch = canvas.height = canvas.clientHeight || 480;

      ctx.clearRect(0, 0, cw, ch);

      // Default positioning coordinates
      let targetX = cw / 2;
      let targetY = ch * 0.65;
      let targetScale = 1.0;
      let targetAngle = 0;

      // 1. If Camera is Active, draw video frame
      if (cameraActive && video && video.readyState >= 2) {
        ctx.save();
        if (facingMode === "user") {
          // Mirror front camera
          ctx.translate(cw, 0);
          ctx.scale(-1, 1);
        }
        ctx.drawImage(video, 0, 0, cw, ch);
        ctx.restore();

        // Run Landmark Detection if loaded
        if (isTaskVisionLoaded && landmarker && video.currentTime !== lastVideoTime) {
          lastVideoTime = video.currentTime;
          try {
            const results = landmarker.detectForVideo(video, performance.now());

            if (jewelType === "necklace" && results.faceLandmarks && results.faceLandmarks[0]) {
              const lm = results.faceLandmarks[0];
              // Landmark 152 is chin, landmark 234 / 454 are left/right cheek edges
              const chin = lm[152];
              const leftCheek = lm[234];
              const rightCheek = lm[454];

              // Invert X if mirrored
              const chinX = facingMode === "user" ? (1 - chin.x) * cw : chin.x * cw;
              const chinY = chin.y * ch;

              const faceWidth = Math.abs((rightCheek.x - leftCheek.x) * cw);
              const dx = (rightCheek.x - leftCheek.x) * cw;
              const dy = (rightCheek.y - leftCheek.y) * ch;
              targetAngle = Math.atan2(dy, dx);

              targetX = chinX;
              targetY = chinY + faceWidth * 0.45; // Neck base sits below chin
              targetScale = (faceWidth / 180) * 1.1;
              setTrackingStatus("locked");
            } else if (jewelType === "ring" && results.landmarks && results.landmarks[0]) {
              const lm = results.landmarks[0];
              // Landmark 13 is ring finger MCP joint, landmark 14 is PIP joint
              const ringKnuckle = lm[13];
              const ringPip = lm[14];

              const rx = facingMode === "user" ? (1 - ringKnuckle.x) * cw : ringKnuckle.x * cw;
              const ry = ringKnuckle.y * ch;

              const rpx = facingMode === "user" ? (1 - ringPip.x) * cw : ringPip.x * cw;
              const rpy = ringPip.y * ch;

              const fdx = rpx - rx;
              const fdy = rpy - ry;
              targetAngle = Math.atan2(fdy, fdx) - Math.PI / 2;

              targetX = (rx + rpx) / 2;
              targetY = (ry + rpy) / 2;
              const dist = Math.hypot(fdx, fdy);
              targetScale = (dist / 40) * 0.8;
              setTrackingStatus("locked");
            } else {
              setTrackingStatus("searching");
            }
          } catch {
            // keep standard coordinates
          }
        }
      } else {
        // Fallback Studio Mode (Model or Uploaded photo background)
        setTrackingStatus("manual");
        const fallbackSrc = uploadedImage || MODEL_PREVIEWS[activeModelIndex].src;
        // In fallback mode, place in upper-chest / neck zone
        targetX = cw / 2;
        targetY = jewelType === "ring" ? ch * 0.5 : ch * 0.65;
        targetScale = 0.95;
      }

      // Apply User Fine-Tuning Offsets
      const finalX = targetX + offsetX;
      const finalY = targetY + offsetY;
      const finalScale = targetScale * scaleAdjust;
      const finalAngle = targetAngle + (rotationAdjust * Math.PI) / 180;

      // 2. Render Calibrated Jewellery Overlay
      if (jewelImg && jewelImg.complete && jewelImg.naturalWidth > 0) {
        ctx.save();
        ctx.translate(finalX, finalY);
        ctx.rotate(finalAngle);

        const aspect = jewelImg.naturalHeight / jewelImg.naturalWidth;
        const renderWidth = (jewelType === "ring" ? 85 : jewelType === "earrings" ? 60 : 260) * finalScale;
        const renderHeight = renderWidth * aspect;

        // Subtle jewel glow reflection
        ctx.shadowColor = "#BFA77A";
        ctx.shadowBlur = 12;

        ctx.drawImage(jewelImg, -renderWidth / 2, -renderHeight / 2, renderWidth, renderHeight);
        ctx.restore();
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      if (landmarker) {
        try {
          landmarker.close();
        } catch {}
      }
    };
  }, [
    isOpen,
    jewelSrc,
    jewelType,
    cameraActive,
    facingMode,
    scaleAdjust,
    offsetX,
    offsetY,
    rotationAdjust,
    activeModelIndex,
    uploadedImage,
  ]);

  const handleCaptureSnapshot = () => {
    if (!canvasRef.current) return;
    const url = canvasRef.current.toDataURL("image/jpeg", 0.95);
    setSnapshotUrl(url);
  };

  const handleDownloadSnapshot = () => {
    if (!snapshotUrl) return;
    const link = document.createElement("a");
    link.href = snapshotUrl;
    link.download = `Maison-Vendome-${product?.slug || "creation"}-tryon.jpg`;
    link.click();
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setUploadedImage(reader.result as string);
        stopCamera();
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddToCart = () => {
    if (!product) return;
    addToCart(product, 1);
    setIsAddedToBag(true);
    setTimeout(() => {
      setIsAddedToBag(false);
      closeTryOn();
    }, 1200);
  };

  if (!isOpen || !product) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/90 backdrop-blur-2xl">
      <div className="relative w-full max-w-5xl h-[92vh] max-h-[820px] bg-[#0c0c11] border border-[#BFA77A]/40 rounded-3xl overflow-hidden shadow-[0_25px_70px_rgba(0,0,0,0.95)] flex flex-col text-white">
        {/* Top Studio Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-[#07070a]">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-4 h-4 text-[#BFA77A]" />
            <div>
              <span className="font-display tracking-[0.2em] text-xs uppercase text-white block">
                Maison Vendôme AR Studio
              </span>
              <span className="text-[9px] uppercase tracking-widest text-[#BFA77A]">
                Virtual Jewellery Fitting • {jewelType.toUpperCase()}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Tracking Status Pill */}
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] font-mono">
              <span
                className={`w-2 h-2 rounded-full ${
                  trackingStatus === "locked"
                    ? "bg-emerald-400 animate-pulse"
                    : trackingStatus === "searching"
                    ? "bg-amber-400 animate-ping"
                    : "bg-blue-400"
                }`}
              />
              <span className="text-white/70">
                {trackingStatus === "locked"
                  ? "Landmarks Locked"
                  : trackingStatus === "searching"
                  ? "Detecting Landmarks..."
                  : "Studio Calibration"}
              </span>
            </div>

            <button
              onClick={closeTryOn}
              aria-label="Close Try-On Studio"
              className="p-2 rounded-full bg-white/5 hover:bg-white/15 text-white/70 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Hidden Camera Video Input Element */}
        <video
          ref={videoRef}
          playsInline
          muted
          autoPlay
          className="hidden"
        />

        {/* Main Viewport & Interactive Canvas */}
        <div className="relative flex-1 bg-black flex items-center justify-center overflow-hidden">
          {/* Main Visual Canvas */}
          <canvas
            ref={canvasRef}
            className="w-full h-full object-contain"
          />

          {/* Initializing Spinner */}
          {isInitializing && (
            <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center gap-3 z-20">
              <div className="w-10 h-10 border-2 border-[#BFA77A] border-t-transparent rounded-full animate-spin" />
              <p className="text-xs uppercase tracking-widest text-[#DFCCA4] font-mono">
                Initiating Optical Sensor & Landmarks...
              </p>
            </div>
          )}

          {/* Camera Error / Permission Notice */}
          {cameraError && !uploadedImage && (
            <div className="absolute top-4 inset-x-4 max-w-lg mx-auto bg-black/80 border border-amber-500/40 rounded-xl p-4 text-xs text-amber-200 z-20 backdrop-blur-md flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-white">Camera Mode Unavailable</p>
                <p className="text-[11px] text-white/70 mt-1">{cameraError}</p>
              </div>
            </div>
          )}

          {/* Snapshot Preview Modal Overlay */}
          {snapshotUrl && (
            <div className="absolute inset-0 bg-black/95 z-30 flex flex-col items-center justify-center p-6 space-y-4">
              <div className="relative max-w-md w-full aspect-4/3 rounded-2xl overflow-hidden border border-[#BFA77A] shadow-2xl">
                <Image src={snapshotUrl} alt="Captured preview" fill className="object-contain" />
              </div>
              <p className="text-xs text-white/60 font-serif italic">
                Captured with Maison Vendôme Virtual Try-On Studio
              </p>
              <div className="flex gap-3">
                <button
                  onClick={handleDownloadSnapshot}
                  className="px-6 py-2.5 rounded-full bg-[#BFA77A] hover:bg-white text-black font-semibold text-xs uppercase tracking-wider flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Portrait</span>
                </button>
                <button
                  onClick={() => setSnapshotUrl(null)}
                  className="px-6 py-2.5 rounded-full border border-white/20 text-white hover:bg-white/10 text-xs uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Retake
                </button>
              </div>
            </div>
          )}

          {/* Floating Camera & Control Buttons on Canvas */}
          <div className="absolute top-4 right-4 flex flex-col gap-2 z-10">
            {cameraActive && (
              <button
                onClick={() => setFacingMode((prev) => (prev === "user" ? "environment" : "user"))}
                aria-label="Switch camera"
                className="p-3 rounded-full bg-black/60 hover:bg-black/90 backdrop-blur-md border border-white/20 text-white transition-colors"
                title="Switch Camera"
              >
                <SwitchCamera className="w-4 h-4 text-[#BFA77A]" />
              </button>
            )}

            <button
              onClick={() => {
                if (cameraActive) {
                  stopCamera();
                } else {
                  startCamera();
                }
              }}
              className="p-3 rounded-full bg-black/60 hover:bg-black/90 backdrop-blur-md border border-white/20 text-white transition-colors"
              title={cameraActive ? "Switch to Studio Models" : "Start Live Camera"}
            >
              <Camera className="w-4 h-4 text-[#BFA77A]" />
            </button>
          </div>

          {/* Capture Snapshot Action Button */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex items-center gap-4">
            <button
              onClick={handleCaptureSnapshot}
              className="px-6 py-3 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/30 text-white text-xs font-semibold uppercase tracking-wider flex items-center gap-2 shadow-2xl transition-all hover:scale-105 cursor-pointer"
            >
              <Camera className="w-4 h-4 text-[#BFA77A]" />
              <span>Capture Fitting Portrait</span>
            </button>
          </div>
        </div>

        {/* Bottom Control Deck (Sliders & Studio Mode) */}
        <div className="bg-[#07070a] border-t border-white/10 p-4 md:p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            {/* Calibration Sliders (Scale, Nudge Y, Rotation) */}
            <div className="md:col-span-8 flex flex-wrap items-center gap-4 md:gap-6 text-xs text-white/70">
              <div className="flex items-center gap-2 min-w-[140px]">
                <span className="text-[10px] uppercase tracking-wider text-white/40">Scale:</span>
                <input
                  type="range"
                  min="0.6"
                  max="1.6"
                  step="0.05"
                  value={scaleAdjust}
                  onChange={(e) => setScaleAdjust(parseFloat(e.target.value))}
                  className="w-24 accent-[#BFA77A] cursor-pointer"
                />
                <span className="font-mono text-[10px] w-6">{Math.round(scaleAdjust * 100)}%</span>
              </div>

              <div className="flex items-center gap-2 min-w-[140px]">
                <span className="text-[10px] uppercase tracking-wider text-white/40">Nudge Y:</span>
                <input
                  type="range"
                  min="-80"
                  max="80"
                  step="2"
                  value={offsetY}
                  onChange={(e) => setOffsetY(parseInt(e.target.value))}
                  className="w-24 accent-[#BFA77A] cursor-pointer"
                />
              </div>

              <div className="flex items-center gap-2 min-w-[140px]">
                <span className="text-[10px] uppercase tracking-wider text-white/40">Rotate:</span>
                <input
                  type="range"
                  min="-25"
                  max="25"
                  step="1"
                  value={rotationAdjust}
                  onChange={(e) => setRotationAdjust(parseInt(e.target.value))}
                  className="w-20 accent-[#BFA77A] cursor-pointer"
                />
              </div>

              <button
                onClick={() => {
                  setScaleAdjust(1.0);
                  setOffsetY(0);
                  setOffsetX(0);
                  setRotationAdjust(0);
                }}
                className="text-[11px] text-[#BFA77A] hover:underline flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            </div>

            {/* Direct Add to Bag CTA */}
            <div className="md:col-span-4 flex items-center justify-end gap-4">
              <div className="text-right hidden sm:block">
                <span className="text-xs text-white/40 block">Acquisition:</span>
                <span className="font-sans font-semibold text-white">{formatPrice(product.price)}</span>
              </div>

              <button
                onClick={handleAddToCart}
                disabled={isAddedToBag}
                className="py-3 px-6 rounded-full bg-[#BFA77A] hover:bg-white text-black font-semibold text-xs uppercase tracking-[0.2em] flex items-center gap-2 transition-all cursor-pointer shadow-lg"
              >
                {isAddedToBag ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-800" />
                    <span>Added to Bag</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    <span>Acquire Piece</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Studio Models / Photo Upload Bar if camera is inactive */}
          {!cameraActive && (
            <div className="pt-3 border-t border-white/5 flex flex-wrap items-center justify-between gap-4 text-xs">
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase tracking-wider text-white/40">Studio Models:</span>
                {MODEL_PREVIEWS.map((m, idx) => (
                  <button
                    key={m.id}
                    onClick={() => {
                      setActiveModelIndex(idx);
                      setUploadedImage(null);
                    }}
                    className={`px-2.5 py-1 rounded text-xs transition-colors ${
                      activeModelIndex === idx && !uploadedImage
                        ? "bg-[#BFA77A] text-black font-semibold"
                        : "bg-white/5 text-white/60 hover:text-white"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              <label className="flex items-center gap-1.5 px-3 py-1 rounded bg-white/5 hover:bg-white/10 border border-white/10 text-white/70 hover:text-white cursor-pointer text-xs transition-colors">
                <Upload className="w-3.5 h-3.5 text-[#BFA77A]" />
                <span>Upload Your Portrait</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

