"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import {
  RotateCcw,
  Sparkles,
  Maximize2,
  ZoomIn,
  ZoomOut,
  Play,
  Pause,
  Compass,
} from "lucide-react";

export interface Jewellery3DCanvasProps {
  initialGemstone?: "diamond" | "emerald" | "sapphire" | "ruby" | "champagne";
  initialMetal?: "white-gold" | "yellow-gold" | "rose-gold";
  height?: string;
  showControls?: boolean;
  className?: string;
  productName?: string;
}

const GEMSTONES = {
  diamond: {
    name: "D-Flawless Diamond",
    color: 0xffffff,
    specular: 0xffffff,
    transmission: 0.95,
    roughness: 0.02,
    ior: 2.417,
    dispersion: 0.044,
    description: "Type IIa Nitrogen-free pure carbon crystal with maximum fire",
  },
  emerald: {
    name: "Muzo Colombian Emerald",
    color: 0x00a86b,
    specular: 0x80ffd0,
    transmission: 0.88,
    roughness: 0.05,
    ior: 1.58,
    dispersion: 0.014,
    description: "Deep Jardin inclusions with supreme verdant saturation",
  },
  sapphire: {
    name: "Ceylon Royal Sapphire",
    color: 0x1442bb,
    specular: 0x88b5ff,
    transmission: 0.86,
    roughness: 0.04,
    ior: 1.77,
    dispersion: 0.018,
    description: "Unheated cornflower velvet depth from Sri Lankan riverbeds",
  },
  ruby: {
    name: "Burmese Pigeon Blood Ruby",
    color: 0xc8102e,
    specular: 0xff8098,
    transmission: 0.85,
    roughness: 0.04,
    ior: 1.76,
    dispersion: 0.018,
    description: "Fluorescent crimson core with legendary Mogok pedigree",
  },
  champagne: {
    name: "Argyle Champagne Diamond",
    color: 0xdfcca4,
    specular: 0xfff5e0,
    transmission: 0.92,
    roughness: 0.03,
    ior: 2.417,
    dispersion: 0.038,
    description: "Warm cognac and honey overtone certified natural fancy",
  },
};

const METALS = {
  "white-gold": {
    name: "Platinum 950",
    color: 0xe8e8ea,
    metalness: 0.98,
    roughness: 0.12,
  },
  "yellow-gold": {
    name: "18K Imperial Gold",
    color: 0xd4af37,
    metalness: 0.96,
    roughness: 0.15,
  },
  "rose-gold": {
    name: "18K Sèvres Rose Gold",
    color: 0xb76e79,
    metalness: 0.95,
    roughness: 0.14,
  },
};

export function Jewellery3DCanvas({
  initialGemstone = "diamond",
  initialMetal = "white-gold",
  height = "h-[450px] sm:h-[550px] md:h-[620px]",
  showControls = true,
  className = "",
  productName = "Vendôme Solitaire Masterwork",
}: Jewellery3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const gemMeshRef = useRef<THREE.Mesh | null>(null);
  const metalGroupRef = useRef<THREE.Group | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const animFrameRef = useRef<number | null>(null);

  const [gemstone, setGemstone] = useState<keyof typeof GEMSTONES>(initialGemstone);
  const [metal, setMetal] = useState<keyof typeof METALS>(initialMetal);
  const [isAutoRotating, setIsAutoRotating] = useState(true);
  const [azimuth, setAzimuth] = useState(0);
  const [polar, setPolar] = useState(75);
  const [zoomFactor, setZoomFactor] = useState(1.0);
  const [webglSupported, setWebglSupported] = useState(true);

  // Initialize Three.js Scene
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Check WebGL availability
    try {
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
      if (!gl) {
        setWebglSupported(false);
        return;
      }
    } catch {
      setWebglSupported(false);
      return;
    }

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 550;

    // 1. Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // 2. Camera
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 1.2, 5.2);
    cameraRef.current = camera;

    // 3. Renderer with antialiasing and tone mapping
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.35;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // 4. Orbit Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 3.0;
    controls.maxDistance = 8.5;
    controls.maxPolarAngle = Math.PI / 1.7; // Don't go completely underneath
    controls.minPolarAngle = Math.PI / 6;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.9;
    controls.enablePan = false;
    controlsRef.current = controls;

    // 5. Lighting Setup for Ultra-Luxury Diamond & Metal Fire
    // Ambient light
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
    scene.add(ambientLight);

    // Directional Key Light (Pure White Specular Focus)
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.8);
    keyLight.position.set(5, 8, 6);
    scene.add(keyLight);

    // Warm Golden Fill Light
    const fillLight = new THREE.DirectionalLight(0xffecd2, 1.6);
    fillLight.position.set(-6, -2, -4);
    scene.add(fillLight);

    // Cool Platinum Rim Light (Defines Ring Silhouette)
    const rimLight = new THREE.DirectionalLight(0xd4e4ff, 2.2);
    rimLight.position.set(0, 10, -8);
    scene.add(rimLight);

    // Dynamic Facet Glint Point Light (Orbiting slowly)
    const pointLight = new THREE.PointLight(0xffffff, 3.0, 12);
    pointLight.position.set(0, 2, 2.5);
    scene.add(pointLight);

    // 6. PROCEDURAL JEWELLERY GEOMETRY: Ring Shank, Crown Setting & Faceted Solitaire
    const masterGroup = new THREE.Group();
    scene.add(masterGroup);

    // Metal Material
    const metalMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(METALS[initialMetal].color),
      metalness: METALS[initialMetal].metalness,
      roughness: METALS[initialMetal].roughness,
      envMapIntensity: 1.5,
    });

    const metalGroup = new THREE.Group();
    metalGroupRef.current = metalGroup;
    masterGroup.add(metalGroup);

    // 6a. Ring Band (Sculpted Torus with tapered comfort fit)
    const bandGeometry = new THREE.TorusGeometry(1.65, 0.16, 36, 128);
    const bandMesh = new THREE.Mesh(bandGeometry, metalMat);
    bandMesh.rotation.x = Math.PI / 2;
    metalGroup.add(bandMesh);

    // 6b. Inner Band Inscription Ring (Vendôme hallmark accent)
    const innerRingGeom = new THREE.TorusGeometry(1.64, 0.04, 16, 64);
    const innerRingMesh = new THREE.Mesh(innerRingGeom, metalMat);
    innerRingMesh.rotation.x = Math.PI / 2;
    metalGroup.add(innerRingMesh);

    // 6c. Six Cathedral Prongs rising to secure the center stone
    const prongGeom = new THREE.CylinderGeometry(0.045, 0.07, 0.9, 16);
    const prongCapGeom = new THREE.SphereGeometry(0.065, 16, 16);
    const numProngs = 6;
    const prongRadius = 0.58;

    for (let i = 0; i < numProngs; i++) {
      const angle = (i / numProngs) * Math.PI * 2;
      const x = Math.cos(angle) * prongRadius;
      const z = Math.sin(angle) * prongRadius;

      // Prong shaft
      const prong = new THREE.Mesh(prongGeom, metalMat);
      prong.position.set(x * 0.9, 1.45, z * 0.9);
      prong.rotation.z = -Math.cos(angle) * 0.18;
      prong.rotation.x = Math.sin(angle) * 0.18;
      metalGroup.add(prong);

      // Prong talon cap resting over gemstone girdle
      const cap = new THREE.Mesh(prongCapGeom, metalMat);
      cap.position.set(x * 0.85, 1.88, z * 0.85);
      metalGroup.add(cap);
    }

    // 6d. Halo gallery ring under gemstone
    const haloGeom = new THREE.TorusGeometry(0.62, 0.04, 16, 48);
    const haloMesh = new THREE.Mesh(haloGeom, metalMat);
    haloMesh.position.set(0, 1.4, 0);
    haloMesh.rotation.x = Math.PI / 2;
    metalGroup.add(haloMesh);

    // 6e. Shoulder Pavé Diamonds (6 on each shoulder)
    const paveGemMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      metalness: 0.0,
      roughness: 0.02,
      transmission: 0.9,
      ior: 2.417,
      dispersion: 0.04,
      clearcoat: 1.0,
    });
    const paveGeom = new THREE.IcosahedronGeometry(0.065, 1);

    for (let side = -1; side <= 1; side += 2) {
      for (let p = 0; p < 5; p++) {
        const theta = Math.PI / 2 + (side * (0.22 + p * 0.12));
        const px = Math.cos(theta) * 1.65;
        const py = Math.sin(theta) * 1.65;
        const paveStone = new THREE.Mesh(paveGeom, paveGemMat);
        paveStone.position.set(px, py, 0);
        masterGroup.add(paveStone);
      }
    }

    // 6f. Center Gemstone: Authentic Brilliant Solitaire Gem with Crown, Table & Pavilion
    const gemGroup = new THREE.Group();
    gemGroup.position.set(0, 1.65, 0);
    masterGroup.add(gemGroup);

    const initialGemConfig = GEMSTONES[initialGemstone];
    const gemMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(initialGemConfig.color),
      metalness: 0.08,
      roughness: 0.02,
      transmission: 0.92,
      thickness: 1.5,
      ior: initialGemConfig.ior,
      dispersion: initialGemConfig.dispersion,
      specularIntensity: 2.5,
      specularColor: new THREE.Color(0xffffff),
      clearcoat: 1.0,
      clearcoatRoughness: 0.0,
      flatShading: true, // Razor-sharp optical facets
    });

    // Crown (Upper facets & Table)
    const crownGeom = new THREE.CylinderGeometry(0.52, 0.78, 0.38, 16, 1);
    const crownMesh = new THREE.Mesh(crownGeom, gemMat);
    crownMesh.position.y = 0.19;
    gemGroup.add(crownMesh);

    // Pavilion (Inverted pyramid to culet point)
    const pavGeom = new THREE.ConeGeometry(0.78, 0.65, 16, 1);
    const pavMesh = new THREE.Mesh(pavGeom, gemMat);
    pavMesh.rotation.x = Math.PI;
    pavMesh.position.y = -0.32;
    gemGroup.add(pavMesh);

    gemMeshRef.current = crownMesh; // Reference for dynamic color updates

    // Dynamic Facet Glint Sparkle Sprites
    const sparkleLight1 = new THREE.PointLight(0xffffff, 4.0, 8);
    sparkleLight1.position.set(0.5, 2.2, 0.8);
    masterGroup.add(sparkleLight1);

    const sparkleLight2 = new THREE.PointLight(0xdde8ff, 3.5, 8);
    sparkleLight2.position.set(-0.6, 2.0, -0.7);
    masterGroup.add(sparkleLight2);

    // 7. Subtle floating ring oscillation
    masterGroup.position.y = -0.55;

    // 8. Animation & Telemetry Loop
    let clock = new THREE.Clock();

    const animate = () => {
      animFrameRef.current = requestAnimationFrame(animate);

      const elapsedTime = clock.getElapsedTime();

      // Ambient Point Light orbital motion
      pointLight.position.x = Math.sin(elapsedTime * 0.8) * 3;
      pointLight.position.z = Math.cos(elapsedTime * 0.8) * 3;
      pointLight.position.y = 2 + Math.sin(elapsedTime * 1.2) * 0.8;

      // Gentle vertical levitation
      masterGroup.position.y = -0.55 + Math.sin(elapsedTime * 1.5) * 0.05;

      controls.update();

      // Read real camera spherical azimuth & polar angle
      const spherical = new THREE.Spherical();
      spherical.setFromVector3(camera.position);
      const degAzimuth = Math.round(((spherical.theta * 180) / Math.PI + 360) % 360);
      const degPolar = Math.round((spherical.phi * 180) / Math.PI);
      const dist = camera.position.distanceTo(controls.target);
      const zoom = Number((5.2 / dist).toFixed(1));

      setAzimuth(degAzimuth);
      setPolar(degPolar);
      setZoomFactor(zoom);

      renderer.render(scene, camera);
    };

    animate();

    // 9. Resize Listener
    const handleResize = () => {
      if (!container || !rendererRef.current || !cameraRef.current) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      if (rendererRef.current && rendererRef.current.domElement) {
        if (container.contains(rendererRef.current.domElement)) {
          container.removeChild(rendererRef.current.domElement);
        }
        rendererRef.current.dispose();
      }
    };
  }, []);

  // Update Gemstone Material dynamically
  useEffect(() => {
    if (!gemMeshRef.current) return;
    const cfg = GEMSTONES[gemstone];
    const mat = gemMeshRef.current.material as THREE.MeshPhysicalMaterial;
    mat.color.setHex(cfg.color);
    mat.specularColor.setHex(cfg.specular);
    mat.transmission = cfg.transmission;
    mat.roughness = cfg.roughness;
    mat.ior = cfg.ior;
    mat.dispersion = cfg.dispersion;
    mat.attenuationColor.setHex(cfg.color);
    mat.needsUpdate = true;
  }, [gemstone]);

  // Update Metal Material dynamically
  useEffect(() => {
    if (!metalGroupRef.current) return;
    const cfg = METALS[metal];
    metalGroupRef.current.traverse((child) => {
      if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial) {
        child.material.color.setHex(cfg.color);
        child.material.metalness = cfg.metalness;
        child.material.roughness = cfg.roughness;
        child.material.needsUpdate = true;
      }
    });
  }, [metal]);

  // Toggle Auto-rotation
  const toggleAutoRotate = () => {
    if (!controlsRef.current) return;
    const next = !isAutoRotating;
    controlsRef.current.autoRotate = next;
    setIsAutoRotating(next);
  };

  // Preset Camera Angles
  const setCameraPreset = useCallback(
    (preset: "front" | "profile" | "top" | "pavilion" | "hero") => {
      if (!controlsRef.current || !cameraRef.current) return;
      const controls = controlsRef.current;
      const camera = cameraRef.current;

      controls.autoRotate = false;
      setIsAutoRotating(false);

      switch (preset) {
        case "front":
          camera.position.set(0, 0.4, 5.0);
          break;
        case "profile":
          camera.position.set(5.0, 0.2, 0);
          break;
        case "top":
          camera.position.set(0, 5.0, 0.1);
          break;
        case "pavilion":
          camera.position.set(2.4, 2.8, 3.2);
          break;
        case "hero":
          camera.position.set(3.2, 1.8, 3.8);
          break;
      }
      controls.target.set(0, 0.2, 0);
      controls.update();
    },
    []
  );

  // Manual Zoom Step
  const adjustZoom = (delta: number) => {
    if (!cameraRef.current || !controlsRef.current) return;
    const camera = cameraRef.current;
    const dir = new THREE.Vector3();
    camera.getWorldDirection(dir);
    camera.position.addScaledVector(dir, delta);
    controlsRef.current.update();
  };

  const resetView = () => {
    setCameraPreset("hero");
    if (controlsRef.current) {
      controlsRef.current.autoRotate = true;
      setIsAutoRotating(true);
    }
  };

  return (
    <div
      className={`relative w-full ${height} rounded-2xl md:rounded-3xl overflow-hidden bg-gradient-to-b from-[#0c0c12] via-[#050508] to-black border border-white/15 shadow-[0_25px_80px_rgba(0,0,0,0.95)] flex flex-col justify-between select-none ${className}`}
    >
      {/* Fallback if WebGL is unavailable */}
      {!webglSupported && (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center bg-black/95 z-20">
          <Sparkles className="w-10 h-10 text-[#BFC3C8] mb-3 animate-pulse" />
          <h4 className="font-serif text-xl text-white mb-2">3D WebGL Acceleration Required</h4>
          <p className="text-xs text-white/60 max-w-sm">
            Interactive facet refraction requires WebGL hardware acceleration. Please inspect in standard high-resolution photography.
          </p>
        </div>
      )}

      {/* THREE.JS WEBGL CANVAS MOUNT */}
      <div
        ref={mountRef}
        className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing"
        title="Click and drag with mouse to rotate 360°. Scroll to zoom."
      />

      {/* TOP BAR: Real-time Telemetry & Status HUD */}
      <div className="relative z-10 p-4 sm:p-6 flex items-start justify-between pointer-events-none">
        {/* Left: Gemstone & Atelier Hallmark */}
        <div className="flex flex-col gap-1 pointer-events-auto">
          <div className="flex items-center gap-2">
            <span
              className="w-2 h-2 rounded-full inline-block animate-pulse"
              style={{
                background:
                  "radial-gradient(circle at 30% 30%, #ffffff 0%, #E8E8E8 40%, #BFC3C8 100%)",
                boxShadow: "0 0 8px rgba(191,195,200,0.8)",
              }}
            />
            <span className="text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.25em] text-[#E8E8E8]">
              3D Real-Time Atelier
            </span>
          </div>
          <h3 className="font-serif text-lg sm:text-xl md:text-2xl text-white">
            {GEMSTONES[gemstone].name}
          </h3>
          <p className="text-[10px] sm:text-[11px] text-white/50 font-sans max-w-xs hidden sm:block">
            {GEMSTONES[gemstone].description}
          </p>
        </div>

        {/* Right: Telemetry & Auto-rotate Toggle */}
        <div className="flex items-center gap-2 pointer-events-auto">
          <div className="px-3 py-1.5 rounded-full bg-black/75 backdrop-blur-md border border-white/15 text-[10px] font-mono text-white/80 flex items-center gap-2 shadow-lg">
            <Compass className="w-3 h-3 text-[#BFC3C8]" />
            <span>Az: {azimuth}°</span>
            <span>•</span>
            <span>El: {polar}°</span>
            <span>•</span>
            <span className="text-[#E8E8E8]">{zoomFactor}x</span>
          </div>

          <button
            onClick={toggleAutoRotate}
            className={`p-2 rounded-full border transition-all cursor-pointer shadow-lg ${
              isAutoRotating
                ? "bg-[#BFC3C8] text-black border-[#BFC3C8]"
                : "bg-black/70 hover:bg-black text-white/80 border-white/20"
            }`}
            title={isAutoRotating ? "Pause 360° rotation" : "Enable ambient 360° rotation"}
          >
            {isAutoRotating ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
          </button>

          <button
            onClick={resetView}
            className="p-2 rounded-full bg-black/70 hover:bg-black text-white/80 hover:text-white border border-white/20 transition-all cursor-pointer shadow-lg"
            title="Reset to default angle"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* CENTER INTERACTION HINT (Fades out when engaged) */}
      <div className="relative z-10 pointer-events-none flex justify-center">
        <span className="px-4 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-[9px] sm:text-[10px] uppercase tracking-[0.25em] text-white/60 font-sans">
          Drag to rotate 360° • Scroll to zoom • Select gemstones below
        </span>
      </div>

      {/* BOTTOM CONTROLS: Camera Angle Presets, Gemstone Selectors & Metal Alloys */}
      {showControls && (
        <div className="relative z-10 p-4 sm:p-6 bg-gradient-to-t from-black via-black/90 to-transparent flex flex-col gap-3.5 pointer-events-auto">
          {/* Row 1: Camera Angle Presets */}
          <div className="flex items-center justify-between gap-2 overflow-x-auto pb-1 scrollbar-none">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="text-[9px] uppercase tracking-widest text-[#BFC3C8] font-semibold mr-1 shrink-0 hidden sm:inline">
                Angles:
              </span>
              <button
                onClick={() => setCameraPreset("hero")}
                className="px-2.5 sm:px-3 py-1 rounded-full bg-white/5 hover:bg-white/15 text-white/80 text-[10px] uppercase tracking-wider font-mono border border-white/10 hover:border-[#BFC3C8]/50 transition-colors cursor-pointer shrink-0"
              >
                Hero (45°)
              </button>
              <button
                onClick={() => setCameraPreset("front")}
                className="px-2.5 sm:px-3 py-1 rounded-full bg-white/5 hover:bg-white/15 text-white/80 text-[10px] uppercase tracking-wider font-mono border border-white/10 hover:border-[#BFC3C8]/50 transition-colors cursor-pointer shrink-0"
              >
                Front (0°)
              </button>
              <button
                onClick={() => setCameraPreset("profile")}
                className="px-2.5 sm:px-3 py-1 rounded-full bg-white/5 hover:bg-white/15 text-white/80 text-[10px] uppercase tracking-wider font-mono border border-white/10 hover:border-[#BFC3C8]/50 transition-colors cursor-pointer shrink-0"
              >
                Profile (90°)
              </button>
              <button
                onClick={() => setCameraPreset("top")}
                className="px-2.5 sm:px-3 py-1 rounded-full bg-white/5 hover:bg-white/15 text-white/80 text-[10px] uppercase tracking-wider font-mono border border-white/10 hover:border-[#BFC3C8]/50 transition-colors cursor-pointer shrink-0"
              >
                Table Crown
              </button>
              <button
                onClick={() => setCameraPreset("pavilion")}
                className="px-2.5 sm:px-3 py-1 rounded-full bg-white/5 hover:bg-white/15 text-white/80 text-[10px] uppercase tracking-wider font-mono border border-white/10 hover:border-[#BFC3C8]/50 transition-colors cursor-pointer shrink-0"
              >
                Macro Pavilion
              </button>
            </div>

            {/* Quick Zoom Buttons */}
            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={() => adjustZoom(0.5)}
                className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white/80 transition-colors cursor-pointer"
                title="Zoom In"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => adjustZoom(-0.5)}
                className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white/80 transition-colors cursor-pointer"
                title="Zoom Out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Row 2: Gemstone & Metal Alloy Selectors */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-white/10">
            {/* Gemstones */}
            <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto pb-1 scrollbar-none">
              <span className="text-[9px] uppercase tracking-widest text-white/40 font-mono shrink-0 mr-1">
                Gem:
              </span>
              {(Object.keys(GEMSTONES) as Array<keyof typeof GEMSTONES>).map((key) => {
                const item = GEMSTONES[key];
                const isActive = gemstone === key;
                return (
                  <button
                    key={key}
                    onClick={() => setGemstone(key)}
                    className={`px-2.5 sm:px-3 py-1 rounded-full text-[10px] uppercase tracking-wider font-medium flex items-center gap-1.5 transition-all cursor-pointer shrink-0 border ${
                      isActive
                        ? "bg-white/20 text-white border-[#BFC3C8] shadow-[0_0_12px_rgba(191,195,200,0.4)]"
                        : "bg-white/5 text-white/60 hover:text-white border-white/10 hover:border-white/20"
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full inline-block"
                      style={{
                        backgroundColor: `#${item.color.toString(16).padStart(6, "0")}`,
                        boxShadow: isActive ? "0 0 6px currentColor" : "none",
                      }}
                    />
                    <span>{key}</span>
                  </button>
                );
              })}
            </div>

            {/* Metals */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <span className="text-[9px] uppercase tracking-widest text-white/40 font-mono mr-1">
                Metal:
              </span>
              {(Object.keys(METALS) as Array<keyof typeof METALS>).map((mKey) => {
                const isActive = metal === mKey;
                const mItem = METALS[mKey];
                return (
                  <button
                    key={mKey}
                    onClick={() => setMetal(mKey)}
                    className={`px-2.5 py-1 rounded-full text-[10px] uppercase tracking-wider font-medium flex items-center gap-1.5 transition-all cursor-pointer border ${
                      isActive
                        ? "bg-white/20 text-white border-[#BFC3C8]"
                        : "bg-white/5 text-white/60 hover:text-white border-white/10"
                    }`}
                  >
                    <span
                      className="w-2 h-2 rounded-full inline-block"
                      style={{
                        backgroundColor: `#${mItem.color.toString(16).padStart(6, "0")}`,
                      }}
                    />
                    <span>{mKey === "white-gold" ? "Pt 950" : mKey === "yellow-gold" ? "18K Gold" : "Rose"}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

