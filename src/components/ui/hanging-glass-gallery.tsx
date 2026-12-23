"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { GALLERY_ARTWORKS } from "@/src/data/portfolioData";
import { optimizeCloudinaryImage } from "@/src/utils/cloudinary";
import { area, clipRect, rng, shatter, strike, type Pt } from "@/src/utils/glassShatter";

export { area, clipRect, rng, shatter, strike, type Pt };

// Use compact 3:4 WebP derivatives in frames; clicking opens the original full photo.
const galleryThumbnail = (src: string, width: number) => /^\/assets\/gallery\/family-0[1-6]\.webp$/.test(src) ? src.replace(/\.webp$/, "-preview.webp") : optimizeCloudinaryImage(src,width);

export type GlassImage = {
  src: string;
  alt?: string;
  focalX?: number;
  focalY?: number;
};

export type HangingGlassGalleryProps = {
  images?: GlassImage[];
  eyebrow?: string;
  title?: ReactNode;
  caption?: string;
  theme?: "light" | "dark";
  focusRequest?: { index: number; nonce: number } | null;
  autoPlay?: boolean;
  height?: string;
  className?: string;
  style?: CSSProperties;
  onActiveChange?: (index: number) => void;
  onSelectImage?: (index: number) => void;
};

const FRAMES = [
  { x: 0, y: 0.08, z: 0, s: 1 },
  { x: 3.7, y: 0.85, z: -3.1, s: 0.56 },
  { x: 6.4, y: -0.18, z: -1.15, s: 0.86 },
  { x: 9.6, y: 0.68, z: -4.0, s: 0.52 },
  { x: 12.2, y: 0.02, z: -0.55, s: 0.96 },
  { x: 15.4, y: 0.78, z: -2.7, s: 0.62 },
];
const SPAN = 18.4;
const PANE = { w: 2.7, h: 3.5, d: 0.28, rim: 0.21, round: 0.24 };

interface SceneThemeRig {
  fog: THREE.Fog;
  hemi: THREE.HemisphereLight;
  key: THREE.DirectionalLight;
  rim: THREE.DirectionalLight;
  accentLight: THREE.PointLight;
  ringMat: THREE.MeshStandardMaterial | THREE.MeshPhysicalMaterial;
  rimMat: THREE.LineBasicMaterial;
  sheetMat: THREE.MeshStandardMaterial | THREE.MeshPhysicalMaterial;
  clampMat: THREE.MeshStandardMaterial | THREE.MeshPhysicalMaterial;
  capMat: THREE.MeshStandardMaterial;
  wireMat: THREE.LineBasicMaterial;
  bokehMat: THREE.PointsMaterial;
  renderer: THREE.WebGLRenderer;
}

function applySceneTheme(rig: SceneThemeRig, mode: "light" | "dark", isSoftwareGl: boolean) {
  if (mode === "light") {
    rig.fog.color.setHex(0xeae6de);
    rig.fog.near = 10.5;
    rig.fog.far = 23;
    rig.hemi.color.setHex(0xffffff);
    rig.hemi.groundColor.setHex(0xd6d0c6);
    rig.hemi.intensity = 1.45;
    rig.key.color.setHex(0xfff9f0);
    rig.key.intensity = 2.05;
    rig.rim.color.setHex(0xcfdfff);
    rig.rim.intensity = 1.15;
    rig.accentLight.color.setHex(0xff7859);
    rig.accentLight.intensity = 0.75;
    rig.ringMat.color.setHex(0xffffff);
    rig.ringMat.opacity = isSoftwareGl ? 0.34 : 0.28;
    rig.rimMat.color.setHex(0x4b5362);
    rig.rimMat.opacity = 0.36;
    rig.sheetMat.color.setHex(0xffffff);
    rig.sheetMat.opacity = isSoftwareGl ? 0.14 : 0.11;
    rig.clampMat.color.setHex(0xd4d8df);
    rig.clampMat.opacity = isSoftwareGl ? 0.88 : 0.84;
    rig.capMat.color.setHex(0x9ca3af);
    rig.wireMat.color.setHex(0x7c7872);
    rig.wireMat.opacity = 0.3;
    rig.bokehMat.color.setHex(0xffffff);
    rig.bokehMat.opacity = 0.42;
    rig.renderer.toneMappingExposure = 1.02;
  } else {
    rig.fog.color.setHex(0x101218);
    rig.fog.near = 8.8;
    rig.fog.far = 20.5;
    rig.hemi.color.setHex(0xf2f5fb);
    rig.hemi.groundColor.setHex(0x181b22);
    rig.hemi.intensity = 1.25;
    rig.key.color.setHex(0xfff4e6);
    rig.key.intensity = 2.25;
    rig.rim.color.setHex(0xc8dcff);
    rig.rim.intensity = 1.25;
    rig.accentLight.color.setHex(0xff5c3d);
    rig.accentLight.intensity = 1.15;
    rig.ringMat.color.setHex(0xf4f7fc);
    rig.ringMat.opacity = isSoftwareGl ? 0.22 : 0.19;
    rig.rimMat.color.setHex(0xf2f5fa);
    rig.rimMat.opacity = 0.52;
    rig.sheetMat.color.setHex(0xf4f7fc);
    rig.sheetMat.opacity = isSoftwareGl ? 0.085 : 0.075;
    rig.clampMat.color.setHex(0xc9cfd9);
    rig.clampMat.opacity = isSoftwareGl ? 0.62 : 0.54;
    rig.capMat.color.setHex(0xdce1ea);
    rig.wireMat.color.setHex(0xb8c0cc);
    rig.wireMat.opacity = 0.34;
    rig.bokehMat.color.setHex(0xdbe7ff);
    rig.bokehMat.opacity = 0.28;
    rig.renderer.toneMappingExposure = 1.08;
  }
}

function roundedRect(
  w: number,
  h: number,
  r: number,
  path: THREE.Shape | THREE.Path = new THREE.Shape(),
) {
  const x = -w / 2;
  const y = -h / 2;
  path.moveTo(x + r, y);
  path.lineTo(x + w - r, y);
  path.quadraticCurveTo(x + w, y, x + w, y + r);
  path.lineTo(x + w, y + h - r);
  path.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  path.lineTo(x + r, y + h);
  path.quadraticCurveTo(x, y + h, x, y + h - r);
  path.lineTo(x, y + r);
  path.quadraticCurveTo(x, y, x + r, y);
  return path;
}

function createBokehSpriteTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
    g.addColorStop(0, "rgba(255,255,255,0.95)");
    g.addColorStop(0.42, "rgba(255,255,255,0.38)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createProceduralArtworkTexture(index: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 384;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 384, 512);
    grad.addColorStop(0, index % 2 === 0 ? "#242834" : "#1c2029");
    grad.addColorStop(0.55, "#2d2a2e");
    grad.addColorStop(1, "#12141a");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 384, 512);

    ctx.fillStyle = "rgba(255, 92, 61, 0.24)";
    ctx.beginPath();
    ctx.arc(192, 230, 96, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "rgba(244, 246, 250, 0.35)";
    ctx.lineWidth = 2;
    ctx.strokeRect(36, 48, 312, 416);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function applyCoverTextureCrop(
  tex: THREE.Texture,
  imgW: number,
  imgH: number,
  focalX = 0.5,
  focalY = 0.5,
) {
  if (!imgW || !imgH) return;
  const frameAspect = PANE.w / PANE.h;
  const imgAspect = imgW / imgH;
  const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;

  if (imgAspect > frameAspect) {
    const repX = frameAspect / imgAspect;
    tex.repeat.set(repX, 1);
    tex.offset.set((1 - repX) * clamp01(focalX), 0);
  } else if (imgAspect < frameAspect) {
    const repY = imgAspect / frameAspect;
    tex.repeat.set(1, repY);
    tex.offset.set(0, (1 - repY) * (1 - clamp01(focalY)));
  } else {
    tex.repeat.set(1, 1);
    tex.offset.set(0, 0);
  }
  tex.needsUpdate = true;
}

const CSS_ID = "hgg-gallery-styles";

// Note: Intentionally avoids CSS backdrop-filter over the active WebGL canvas for smooth compositing.
const CSS =
  ".hgg-root{position:relative;display:grid;width:100%;overflow:hidden;grid-template:minmax(0,1fr) auto/minmax(0,1fr);--g:clamp(18px,3.6vw,44px);isolation:isolate;touch-action:pan-y}" +
  ".hgg-root[data-theme='dark']{background:radial-gradient(95% 78% at 50% 18%,rgba(196,216,255,.11) 0%,rgba(196,216,255,0) 56%),radial-gradient(62% 52% at 84% 78%,rgba(255,92,61,.11) 0%,rgba(255,92,61,0) 64%),radial-gradient(125% 95% at 50% 34%,#1d212b 0%,#12151c 58%,#0b0d12 100%);color:#f4f2ee}" +
  ".hgg-root[data-theme='light']{background:radial-gradient(95% 78% at 50% 16%,rgba(255,255,255,.92) 0%,rgba(255,255,255,0) 58%),radial-gradient(58% 48% at 82% 80%,rgba(255,92,61,.08) 0%,rgba(255,92,61,0) 64%),linear-gradient(180deg,#f5f3ee 0%,#eae6de 58%,#dfd9ce 100%);color:#161412}" +
  ".hgg-sheen{grid-area:1/1/3/2;pointer-events:none;z-index:1;opacity:.55;transition:opacity .15s ease}" +
  ".hgg-root[data-theme='dark'] .hgg-sheen{background:linear-gradient(118deg,rgba(255,255,255,.075) 0%,rgba(255,255,255,0) 34%,rgba(255,255,255,.03) 62%,rgba(255,255,255,0) 100%)}" +
  ".hgg-root[data-theme='light'] .hgg-sheen{background:linear-gradient(118deg,rgba(255,255,255,.55) 0%,rgba(255,255,255,0) 38%,rgba(255,255,255,.22) 66%,rgba(255,255,255,0) 100%)}" +
  ".hgg-canvas{grid-area:1/1/3/2;width:100%;height:100%;display:block;cursor:grab;z-index:0}" +
  ".hgg-canvas:active{cursor:grabbing}" +
  ".hgg-dock-wrap{grid-area:2/1/3/2;z-index:2;padding:34px var(--g) clamp(16px,2.8vw,28px);pointer-events:none}" +
  ".hgg-copy{display:flex;align-items:flex-end;justify-content:space-between;gap:20px;padding:18px clamp(18px,2.8vw,28px);border-radius:18px;transition:border-color .15s ease}" +
  ".hgg-root[data-theme='dark'] .hgg-copy{background:linear-gradient(180deg,rgba(28,31,39,.78) 0%,rgba(16,18,24,.9) 100%);border:1px solid rgba(255,255,255,.14);box-shadow:inset 0 1px 0 rgba(255,255,255,.2),0 18px 40px -20px rgba(0,0,0,.75)}" +
  ".hgg-root[data-theme='light'] .hgg-copy{background:linear-gradient(180deg,rgba(255,254,251,.84) 0%,rgba(244,240,234,.93) 100%);border:1px solid rgba(20,18,16,.11);box-shadow:inset 0 1px 0 rgba(255,255,255,.95),0 18px 40px -22px rgba(20,18,16,.24)}" +
  ".hgg-text{display:grid;gap:6px;max-width:720px;min-width:0}" +
  ".hgg-eyebrow{font:500 10.5px/1.3 'IBM Plex Mono',ui-monospace,monospace;letter-spacing:.16em;text-transform:uppercase;display:inline-flex;align-items:center;gap:7px}" +
  ".hgg-root[data-theme='dark'] .hgg-eyebrow{color:rgba(244,242,238,.74)}" +
  ".hgg-root[data-theme='light'] .hgg-eyebrow{color:rgba(22,20,18,.64)}" +
  ".hgg-eyebrow b{color:#ff5436;font-weight:700;font-size:8px}" +
  ".hgg-title{margin:0;font:italic 400 clamp(22px,3vw,38px)/1.06 Georgia,'Times New Roman',serif;letter-spacing:-.02em;color:currentColor}" +
  ".hgg-caption{margin:0;font:400 13px/1.55 'Figtree',ui-sans-serif,system-ui,sans-serif;max-width:60ch;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}" +
  ".hgg-root[data-theme='dark'] .hgg-caption{color:rgba(244,242,238,.78)}" +
  ".hgg-root[data-theme='light'] .hgg-caption{color:rgba(22,20,18,.72)}" +
  ".hgg-count{font:600 11.5px/1 'IBM Plex Mono',ui-monospace,monospace;letter-spacing:.16em;white-space:nowrap;display:inline-flex;align-items:center;gap:8px;padding:8px 14px;border-radius:999px;font-variant-numeric:tabular-nums}" +
  ".hgg-root[data-theme='dark'] .hgg-count{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);color:rgba(244,242,238,.92)}" +
  ".hgg-root[data-theme='light'] .hgg-count{background:rgba(20,18,16,.06);border:1px solid rgba(20,18,16,.1);color:rgba(22,20,18,.88)}" +
  ".hgg-count-dot{width:6px;height:6px;border-radius:99px;background:#ff5436}" +
  ".hgg-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}" +
  "@media (max-width:640px){.hgg-root{height:clamp(430px,62svh,520px)!important;min-height:430px!important}.hgg-dock-wrap{padding:18px var(--g) 14px}.hgg-count{display:none}.hgg-copy{padding:14px 16px;border-radius:14px}}" +
  "@media (prefers-reduced-motion:reduce){.hgg-canvas{cursor:default}}";

export default function HangingGlassGallery({
  images = GALLERY_ARTWORKS,
  eyebrow = "Daffa Zain · Field & Academic Archive",
  title = "Night Beneath Taipei 101",
  caption = "Glides continuously across beveled 3D glass frames. Click any panel to open the full photograph.",
  theme = "dark",
  focusRequest = null,
  autoPlay = true,
  height = "clamp(540px, 84svh, 780px)",
  className,
  style,
  onActiveChange,
  onSelectImage,
}: HangingGlassGalleryProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const countRef = useRef<HTMLSpanElement | null>(null);
  const [webglError, setWebglError] = useState(false);
  const themeRef = useRef<"light" | "dark">(theme);
  const themeRigRef = useRef<{ rig: SceneThemeRig; isSoftwareGl: boolean } | null>(null);
  const focusHandlerRef = useRef<((index: number) => void) | null>(null);
  const onActiveChangeRef = useRef(onActiveChange);
  const onSelectImageRef = useRef(onSelectImage);
  themeRef.current = theme;
  onActiveChangeRef.current = onActiveChange;
  onSelectImageRef.current = onSelectImage;

  const list = images.length ? images : GALLERY_ARTWORKS;
  const mediaSignature = list
    .map((item) => `${item.src}|${item.focalX ?? 0.5}|${item.focalY ?? 0.5}`)
    .join(";");

  // Hoist gallery stylesheet once into <head>
  useEffect(() => {
    if (typeof document === "undefined" || document.getElementById(CSS_ID)) return;
    const styleEl = document.createElement("style");
    styleEl.id = CSS_ID;
    styleEl.textContent = CSS;
    document.head.appendChild(styleEl);
  }, []);

  // Update lighting, glass reflections, fog, and bokeh cleanly without rebuilding WebGL
  useEffect(() => {
    const current = themeRigRef.current;
    if (!current) return;
    applySceneTheme(current.rig, theme, current.isSoftwareGl);
  }, [theme]);

  // Trigger smooth shortest-path rotation when requested from outer controls
  useEffect(() => {
    if (!focusRequest) return;
    focusHandlerRef.current?.(focusRequest.index);
  }, [focusRequest]);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

    const probeCanvas = document.createElement("canvas");
    const probeCtx = (probeCanvas.getContext("webgl2") ??
      probeCanvas.getContext("webgl")) as WebGLRenderingContext | null;
    const dbg = probeCtx?.getExtension("WEBGL_debug_renderer_info");
    const rendererStr =
      dbg && probeCtx
        ? String(probeCtx.getParameter(dbg.UNMASKED_RENDERER_WEBGL))
        : "";
    const isSoftwareGl = /SwiftShader|llvmpipe|Software|ANGLE.*Google/i.test(
      rendererStr,
    );
    probeCtx?.getExtension("WEBGL_lose_context")?.loseContext();

    let gl: THREE.WebGLRenderer;
    try {
      gl = new THREE.WebGLRenderer({
        canvas,
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: "high-performance",
      });
      setWebglError(false);
    } catch {
      setWebglError(true);
      return;
    }

    const onContextLost = (event: Event) => {
      event.preventDefault();
      setWebglError(true);
    };
    canvas.addEventListener("webglcontextlost", onContextLost);

    gl.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    gl.outputColorSpace = THREE.SRGBColorSpace;
    gl.setClearColor(0x000000, 0);
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.08;

    const rawCtx = gl.getContext();
    const gl2 =
      isSoftwareGl && typeof WebGL2RenderingContext !== "undefined" && rawCtx instanceof WebGL2RenderingContext
        ? rawCtx
        : null;
    let pendingSync: WebGLSync | null = null;

    const scene = new THREE.Scene();
    const fog = new THREE.Fog(0x101218, 8.8, 20.5);
    scene.fog = fog;

    let pmrem: THREE.PMREMGenerator | null = null;
    let envTex: THREE.Texture | null = null;
    if (!isSoftwareGl) {
      pmrem = new THREE.PMREMGenerator(gl);
      const roomEnv = new RoomEnvironment();
      envTex = pmrem.fromScene(roomEnv, 0.04).texture;
      roomEnv.dispose();
      scene.environment = envTex;
    }

    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 60);
    camera.position.set(0, 0.1, 6.1);

    const hemi = new THREE.HemisphereLight(0xf2f5fb, 0x181b22, 1.25);
    scene.add(hemi);
    const key = new THREE.DirectionalLight(0xfff4e6, 2.25);
    key.position.set(-3.2, 5.4, 6.2);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xc8dcff, 1.25);
    rim.position.set(4.5, 2.4, -3.2);
    scene.add(rim);
    const accentLight = new THREE.PointLight(0xff5c3d, 1.15, 16);
    accentLight.position.set(3.8, -1.8, 2.6);
    scene.add(accentLight);

    const textures: THREE.Texture[] = list.map((_, idx) => createProceduralArtworkTexture(idx));
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");

    const n = textures.length;
    const disposables: { dispose(): void }[] = [];
    const keep = <T extends { dispose(): void }>(x: T) => (
      disposables.push(x), x
    );

    // Ambient floating liquid-light bokeh particles
    const bokehCount = isSoftwareGl ? 18 : 42;
    const bokehRand = rng(2026);
    const bokehPos = new Float32Array(bokehCount * 3);
    const bokehBaseY = new Float32Array(bokehCount);
    const bokehPhase = new Float32Array(bokehCount);
    for (let i = 0; i < bokehCount; i++) {
      bokehPos[i * 3] = (bokehRand() - 0.5) * 16;
      const by = (bokehRand() - 0.45) * 6.4;
      bokehPos[i * 3 + 1] = by;
      bokehBaseY[i] = by;
      bokehPos[i * 3 + 2] = -6 + bokehRand() * 8.2;
      bokehPhase[i] = bokehRand() * Math.PI * 2;
    }
    const bokehGeo = keep(new THREE.BufferGeometry());
    bokehGeo.setAttribute("position", new THREE.BufferAttribute(bokehPos, 3));
    const bokehTex = keep(createBokehSpriteTexture());
    const bokehMat = keep(
      new THREE.PointsMaterial({
        map: bokehTex,
        color: 0xdbe7ff,
        size: isSoftwareGl ? 0.28 : 0.24,
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
      }),
    );
    const bokehPoints = new THREE.Points(bokehGeo, bokehMat);
    scene.add(bokehPoints);

    const outerW = PANE.w + PANE.rim * 2;
    const outerH = PANE.h + PANE.rim * 2;
    const ringShape = roundedRect(outerW, outerH, PANE.round) as THREE.Shape;
    ringShape.holes.push(
      roundedRect(PANE.w, PANE.h, 0.06, new THREE.Path()) as THREE.Path,
    );
    const bevel = {
      bevelEnabled: true,
      bevelSize: 0.042,
      bevelThickness: 0.042,
      bevelSegments: isSoftwareGl ? 1 : 4,
    };
    const ringGeo = keep(
      new THREE.ExtrudeGeometry(ringShape, {
        depth: PANE.d,
        ...bevel,
        curveSegments: isSoftwareGl ? 4 : 8,
      }),
    );
    ringGeo.translate(0, 0, -PANE.d / 2);

    const ringMat = keep(
      isSoftwareGl
        ? new THREE.MeshStandardMaterial({
            color: 0xf4f7fc,
            metalness: 0.12,
            roughness: 0.1,
            transparent: true,
            opacity: 0.22,
            depthWrite: false,
          })
        : new THREE.MeshPhysicalMaterial({
            color: 0xf4f7fc,
            metalness: 0,
            roughness: 0.025,
            ior: 1.48,
            transparent: true,
            opacity: 0.19,
            clearcoat: 1,
            clearcoatRoughness: 0.015,
            envMapIntensity: 3.2,
            depthWrite: false,
          }),
    );
    const rimGeo = keep(new THREE.EdgesGeometry(ringGeo, 28));
    const rimMat = keep(
      new THREE.LineBasicMaterial({
        color: 0xf2f5fa,
        transparent: true,
        opacity: 0.52,
      }),
    );
    const sheetGeo = keep(
      new THREE.ShapeGeometry(
        roundedRect(outerW, outerH, PANE.round) as THREE.Shape,
        isSoftwareGl ? 4 : 8,
      ),
    );
    const sheetMat = keep(
      isSoftwareGl
        ? new THREE.MeshStandardMaterial({
            color: 0xf4f7fc,
            metalness: 0.08,
            roughness: 0.08,
            transparent: true,
            opacity: 0.085,
            depthWrite: false,
          })
        : new THREE.MeshPhysicalMaterial({
            color: 0xf4f7fc,
            metalness: 0,
            roughness: 0.018,
            transparent: true,
            opacity: 0.075,
            clearcoat: 1,
            clearcoatRoughness: 0.02,
            envMapIntensity: 2.3,
            depthWrite: false,
          }),
    );
    const photoGeo = keep(new THREE.PlaneGeometry(PANE.w, PANE.h));

    // Brushed titanium rounded pill clamps
    const clampShape = roundedRect(0.36, 0.4, 0.12) as THREE.Shape;
    const clampGeo = keep(
      new THREE.ExtrudeGeometry(clampShape, {
        depth: PANE.d + 0.16,
        bevelEnabled: !isSoftwareGl,
        bevelSize: 0.02,
        bevelThickness: 0.02,
        bevelSegments: 2,
        curveSegments: isSoftwareGl ? 3 : 6,
      }),
    );
    clampGeo.translate(0, 0, -(PANE.d + 0.16) / 2);
    const clampMat = keep(
      isSoftwareGl
        ? new THREE.MeshStandardMaterial({
            color: 0xc9cfd9,
            metalness: 0.72,
            roughness: 0.24,
            transparent: true,
            opacity: 0.62,
          })
        : new THREE.MeshPhysicalMaterial({
            color: 0xc9cfd9,
            metalness: 0.78,
            roughness: 0.2,
            transparent: true,
            opacity: 0.54,
            clearcoat: 0.9,
            clearcoatRoughness: 0.08,
            envMapIntensity: 2.6,
          }),
    );
    const capGeo = keep(new THREE.CylinderGeometry(0.048, 0.048, 0.15, 12));
    const capMat = keep(
      new THREE.MeshStandardMaterial({
        color: 0xdce1ea,
        metalness: 0.88,
        roughness: 0.22,
      }),
    );
    const wireMat = keep(
      new THREE.LineBasicMaterial({
        color: 0xb8c0cc,
        transparent: true,
        opacity: 0.34,
      }),
    );
    const crackMat = keep(
      new THREE.LineBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0,
      }),
    );
    const sideMat = keep(
      isSoftwareGl
        ? new THREE.MeshStandardMaterial({
            color: 0xffffff,
            emissive: 0x3b221a,
            metalness: 0,
            roughness: 0.12,
            transparent: true,
            opacity: 0.78,
          })
        : new THREE.MeshPhysicalMaterial({
            color: 0xffffff,
            emissive: 0x3b221a,
            metalness: 0,
            roughness: 0.04,
            transparent: true,
            opacity: 0.78,
            clearcoat: 1,
            envMapIntensity: 2.4,
          }),
    );

    const rig: SceneThemeRig = {
      fog,
      hemi,
      key,
      rim,
      accentLight,
      ringMat,
      rimMat,
      sheetMat,
      clampMat,
      capMat,
      wireMat,
      bokehMat,
      renderer: gl,
    };
    themeRigRef.current = { rig, isSoftwareGl };
    applySceneTheme(rig, themeRef.current, isSoftwareGl);

    type Frame = {
      group: THREE.Group;
      photo: THREE.Mesh;
      photoMat: THREE.MeshBasicMaterial;
      glass: THREE.Group;
      img: number;
      sway: number;
      lean: number;
      hit?: {
        t0: number;
        shards: THREE.Mesh[];
        vel: THREE.Vector3[];
        spin: THREE.Vector3[];
        crack: THREE.LineSegments;
        next: number;
        faceMat: THREE.MeshBasicMaterial;
      };
    };

    const frames: Frame[] = FRAMES.map((f, i) => {
      const group = new THREE.Group();
      group.scale.setScalar(f.s);
      const img = i % n;
      const photoMat = keep(
        new THREE.MeshBasicMaterial({ map: textures[img] }),
      );
      const photo = new THREE.Mesh(photoGeo, photoMat);
      photo.userData.frame = i;
      group.add(photo);

      const glass = new THREE.Group();
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.renderOrder = 2;
      glass.add(ring);
      glass.add(new THREE.LineSegments(rimGeo, rimMat));
      for (const z of [PANE.d / 2 + 0.044, -PANE.d / 2 - 0.044]) {
        const sheet = new THREE.Mesh(sheetGeo, sheetMat);
        sheet.position.z = z;
        sheet.renderOrder = 3;
        glass.add(sheet);
      }
      group.add(glass);

      const top = outerH / 2;
      for (const sx of [-1, 1]) {
        const x = sx * PANE.w * 0.33;
        const clamp = new THREE.Mesh(clampGeo, clampMat);
        clamp.position.set(x, top - 0.06, 0);
        clamp.renderOrder = 4;
        group.add(clamp);
        const cap = new THREE.Mesh(capGeo, capMat);
        cap.position.set(x, top + 0.21, 0);
        group.add(cap);
        const wg = keep(
          new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(x, top + 0.28, 0),
            new THREE.Vector3(x * 0.52, 40, 0),
          ]),
        );
        group.add(new THREE.Line(wg, wireMat));
      }

      scene.add(group);
      return { group, photo, photoMat, glass, img, sway: i * 1.7, lean: 0 };
    });

    list.forEach((im, idx) => {
      loader.load(
        galleryThumbnail(im.src, 960),
        (loaded) => {
          if (disposed) {
            loaded.dispose();
            return;
          }
          const imgObj = loaded.image as { width?: number; height?: number } | undefined;
          if (imgObj?.width && imgObj?.height) {
            applyCoverTextureCrop(
              loaded,
              imgObj.width,
              imgObj.height,
              im.focalX ?? 0.5,
              im.focalY ?? 0.5,
            );
          }
          loaded.colorSpace = THREE.SRGBColorSpace;
          loaded.anisotropy = isSoftwareGl
            ? 1
            : Math.min(8, gl.capabilities.getMaxAnisotropy());
          const old = textures[idx];
          textures[idx] = loaded;
          frames.forEach((fr) => {
            if (fr.img === idx) {
              fr.photoMat.map = loaded;
              fr.photoMat.needsUpdate = true;
            }
            if (fr.hit && fr.img === idx) {
              fr.hit.faceMat.map = loaded;
              fr.hit.faceMat.needsUpdate = true;
            }
          });
          old.dispose();
        },
        undefined,
        () => {
          // Retain procedural fallback if external asset fails
        },
      );
    });

    const strikeFrame = (fr: Frame, u: number, v: number, t0: number) => {
      if (fr.hit) return;
      const cx = u * PANE.w;
      const cy = v * PANE.h;
      const polys = shatter(PANE.w, PANE.h, cx, cy, Math.floor(t0 * 1000) + 11);
      const next = (fr.img + 1) % n;
      const faceMat = new THREE.MeshBasicMaterial({
        map: textures[fr.img],
        transparent: true,
      });
      const crackPts: THREE.Vector3[] = [];
      const shards = polys.map((poly) => {
        const shape = new THREE.Shape(
          poly.map(([x, y]) => new THREE.Vector2(x, y)),
        );
        const g = isSoftwareGl
          ? new THREE.ShapeGeometry(shape, 1)
          : new THREE.ExtrudeGeometry(shape, {
              depth: PANE.d * 0.85,
              bevelEnabled: false,
            });
        const uv = g.getAttribute("uv") as THREE.BufferAttribute;
        const pos = g.getAttribute("position") as THREE.BufferAttribute;
        for (let k = 0; k < uv.count; k++) {
          uv.setXY(k, pos.getX(k) / PANE.w, pos.getY(k) / PANE.h);
        }
        uv.needsUpdate = true;
        let mx = 0;
        let my = 0;
        for (const [x, y] of poly) {
          mx += x;
          my += y;
        }
        mx /= poly.length;
        my /= poly.length;
        g.translate(-mx, -my, isSoftwareGl ? 0 : -PANE.d * 0.4);
        const m = new THREE.Mesh(
          g,
          isSoftwareGl ? faceMat : [faceMat, sideMat],
        );
        m.position.set(mx - PANE.w / 2, my - PANE.h / 2, 0.02);
        m.userData.home = m.position.clone();
        for (let k = 0; k < poly.length; k++) {
          const a = poly[k];
          const b = poly[(k + 1) % poly.length];
          crackPts.push(
            new THREE.Vector3(a[0] - PANE.w / 2, a[1] - PANE.h / 2, 0.1),
            new THREE.Vector3(b[0] - PANE.w / 2, b[1] - PANE.h / 2, 0.1),
          );
        }
        m.visible = false;
        fr.group.add(m);
        return m;
      });
      const crackGeo = new THREE.BufferGeometry().setFromPoints(crackPts);
      const crack = new THREE.LineSegments(crackGeo, crackMat);
      fr.group.add(crack);
      const r = rng(Math.floor(t0 * 997) + 3);
      const vel = shards.map((m) => {
        const dx = m.position.x - (cx - PANE.w / 2);
        const dy = m.position.y - (cy - PANE.h / 2);
        const dist = Math.hypot(dx, dy) + 0.15;
        const push = 1.5 / (0.45 + dist);
        return new THREE.Vector3(
          (dx / dist) * push * (0.6 + r() * 0.7),
          (dy / dist) * push * (0.5 + r() * 0.7) + 0.35,
          (0.5 + r() * 1.4) * (1.6 / (0.6 + dist)),
        );
      });
      const spin = shards.map(
        () =>
          new THREE.Vector3(
            (r() - 0.5) * 5,
            (r() - 0.5) * 5,
            (r() - 0.5) * 3.5,
          ),
      );
      fr.hit = { t0, shards, vel, spin, crack, next, faceMat };
    };

    let W = 1;
    let H = 1;
    let narrow = false;
    const ro = new ResizeObserver(([e]) => {
      W = Math.max(1, e.contentRect.width);
      H = Math.max(1, e.contentRect.height);
      gl.setSize(W, H, false);
      camera.aspect = W / H;
      camera.fov = camera.aspect < 0.8 ? 58 : 42;
      camera.position.z =
        camera.aspect < 0.8 ? 8.4 : camera.aspect < 1.2 ? 7.4 : 6.1;
      narrow = camera.aspect < 1.1;
      camera.updateProjectionMatrix();
    });
    ro.observe(canvas);

    const ray = new THREE.Raycaster();
    const ndc = new THREE.Vector2(9, 9);
    const lookTarget = new THREE.Vector3(0, 0.1, -2);
    const interactables = frames.map((f) => f.photo);

    const st = {
      pan: 0,
      targetPan: null as number | null,
      vel: 0,
      drag: false,
      downX: 0,
      lastX: 0,
      moved: 0,
      nextAuto: 4.5,
      hover: -1,
      px: 0,
      py: 0,
      cx: 0,
      cy: 0,
      lastFrontImg: -1,
    };

    // Shortest-path focus transition for outer carousel controls
    focusHandlerRef.current = (targetImageIndex: number) => {
      const normalized = ((targetImageIndex % n) + n) % n;
      let matchIdx = frames.findIndex((fr) => fr.img === normalized);
      if (matchIdx === -1) {
        matchIdx = normalized % frames.length;
        frames[matchIdx].img = normalized;
        frames[matchIdx].photoMat.map = textures[normalized];
        frames[matchIdx].photoMat.needsUpdate = true;
      }
      const frameX = FRAMES[matchIdx].x;
      const curX = (((frameX - st.pan * 3) % SPAN) + SPAN * 1.5) % SPAN - SPAN / 2;
      st.targetPan = st.pan + curX / 3;
      st.vel = 0;
    };

    const pick = (x: number, y: number) => {
      ndc.set((x / W) * 2 - 1, -(y / H) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      const hits = ray.intersectObjects(interactables, false);
      return hits.length && hits[0].uv
        ? {
            i: hits[0].object.userData.frame as number,
            u: hits[0].uv.x,
            v: hits[0].uv.y,
          }
        : null;
    };

    const down = (e: PointerEvent) => {
      st.drag = true;
      st.targetPan = null;
      st.downX = st.lastX = e.clientX;
      st.moved = 0;
      canvas.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      const p = pick(e.offsetX, e.offsetY);
      st.hover = p ? p.i : -1;
      st.px = (e.offsetX / W) * 2 - 1;
      st.py = (e.offsetY / H) * 2 - 1;
      canvas.style.cursor = p && !st.drag ? "pointer" : "";
      if (!st.drag) return;
      const dx = e.clientX - st.lastX;
      st.lastX = e.clientX;
      st.moved += Math.abs(dx);
      st.pan -= dx * 0.012;
      st.vel = -dx * 0.6;
    };
    const up = (e: PointerEvent) => {
      st.drag = false;
      if (st.moved < 6) {
        const p = pick(e.offsetX, e.offsetY);
        if (p) {
          const targetFrame = frames[p.i];
          const selectedIndex = targetFrame.img;
          strikeFrame(targetFrame, p.u, p.v, clock);
          onSelectImageRef.current?.(selectedIndex);
        }
      }
    };
    const cancel = () => {
      st.drag = false;
    };

    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", cancel);

    if (!isSoftwareGl) {
      gl.compile(scene, camera);
    }

    let clock = 0;
    let last = performance.now();
    let raf = 0;
    let timerId = 0;
    let visible = true;
    let disposed = false;

    const scheduleNext = () => {
      if (!visible || document.hidden || disposed) return;
      if (isSoftwareGl) {
        timerId = window.setTimeout(frame, 130);
      } else {
        raf = requestAnimationFrame(frame);
      }
    };

    const frame = () => {
      raf = 0;
      timerId = 0;
      if (!visible || document.hidden || disposed) return;

      if (gl2 && pendingSync) {
        const status = gl2.getSyncParameter(pendingSync, gl2.SYNC_STATUS);
        if (status === gl2.UNSIGNALED) {
          scheduleNext();
          return;
        }
        gl2.deleteSync(pendingSync);
        pendingSync = null;
      }

      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      clock += dt;
      const still = reduce.matches;

      if (!st.drag) {
        if (st.targetPan !== null) {
          const delta = st.targetPan - st.pan;
          if (still || Math.abs(delta) < 0.004) {
            st.pan = st.targetPan;
            st.targetPan = null;
          } else {
            st.pan += delta * Math.min(1, dt * 6.5);
          }
        } else {
          st.vel *= Math.exp(-dt * 3);
          const autoSpeed = autoPlay ? (narrow ? 0.09 : 0.14) : 0;
          st.pan += (still ? 0 : autoSpeed * dt) + st.vel * dt * 0.02;
        }
      }

      const targetCamX = still
        ? 0
        : st.px * 0.72 + Math.sin(clock * 0.35) * 0.22;
      const targetCamY = still
        ? 0
        : st.py * 0.58 + Math.cos(clock * 0.28) * 0.11;
      st.cx += (targetCamX - st.cx) * Math.min(1, dt * 3);
      st.cy += (targetCamY - st.cy) * Math.min(1, dt * 3);
      camera.position.x = st.cx * 0.35;
      camera.position.y = 0.1 - st.cy * 0.18;
      lookTarget.set(camera.position.x * 0.5, 0.1, -2);
      camera.lookAt(lookTarget);

      if (!still) {
        const bAttr = bokehGeo.getAttribute("position") as THREE.BufferAttribute;
        for (let i = 0; i < bokehCount; i++) {
          bAttr.setY(i, bokehBaseY[i] + Math.sin(clock * 0.48 + bokehPhase[i]) * 0.24);
        }
        bAttr.needsUpdate = true;
      }

      let nearest = 0;
      let nearestD = Infinity;
      let front = 0;
      let frontD = Infinity;

      frames.forEach((fr, i) => {
        const f = FRAMES[i];
        const x =
          ((((f.x - st.pan * 3) % SPAN) + SPAN * 1.5) % SPAN) - SPAN / 2;
        const sw = still ? 0 : Math.sin(clock * 0.68 + fr.sway);
        fr.lean +=
          ((st.hover === i && !fr.hit ? 1 : 0) - fr.lean) *
          (still ? 1 : Math.min(1, dt * 6));
        const yaw = (-0.42 + x * -0.042 + sw * 0.055) * (1 - fr.lean * 0.86);
        fr.group.position.set(x, f.y + sw * 0.045, f.z + fr.lean * 0.5);
        fr.group.rotation.set(0.036 * sw, yaw, 0.018 * sw * (1 - fr.lean));

        const d = Math.abs(x) + Math.abs(f.z) * 0.6;
        if (d < nearestD && !fr.hit) {
          nearestD = d;
          nearest = i;
        }
        if (d < frontD) {
          frontD = d;
          front = i;
        }

        if (fr.hit) {
          const s = strike(still ? 2.6 : clock - fr.hit.t0);
          const h = fr.hit;
          crackMat.opacity = Math.max(0.0001, s.crack * (1 - s.burst * 4));
          h.crack.visible = s.burst < 0.25;
          if (s.burst > 0) {
            fr.photoMat.map = textures[h.next];
            fr.glass.visible = s.reform > 0;
            fr.glass.scale.setScalar(0.96 + 0.04 * s.reform);
            const k = s.burst;
            const tt = k * 1.8;
            const travel = (1 - Math.exp(-2.6 * tt)) / 2.6;
            const fade = 1 - Math.max(0, (k - 0.62) / 0.38);
            h.shards.forEach((m, j) => {
              m.visible = k < 1;
              const home = m.userData.home as THREE.Vector3;
              m.position.set(
                home.x + h.vel[j].x * travel * 2.2,
                home.y + h.vel[j].y * travel * 2.2 - 1.5 * tt * tt * 0.5,
                home.z + h.vel[j].z * travel * 2.4,
              );
              m.rotation.set(
                h.spin[j].x * travel * 2,
                h.spin[j].y * travel * 2,
                h.spin[j].z * travel * 2,
              );
              const mat = Array.isArray(m.material)
                ? (m.material[0] as THREE.MeshBasicMaterial)
                : (m.material as THREE.MeshBasicMaterial);
              mat.opacity = fade;
            });
            sideMat.opacity = 0.78 * fade;
          } else {
            h.shards.forEach((m) => (m.visible = false));
          }

          if (s.done) {
            h.shards.forEach((m) => {
              fr.group.remove(m);
              m.geometry.dispose();
            });
            fr.group.remove(h.crack);
            h.crack.geometry.dispose();
            h.faceMat.dispose();
            fr.img = h.next;
            fr.hit = undefined;
            fr.glass.visible = true;
            fr.glass.scale.setScalar(1);
            sideMat.opacity = 0.78;
          }
        }
      });

      if (autoPlay && !still && !st.drag && st.targetPan === null && clock > st.nextAuto) {
        st.nextAuto = clock + 7.2;
        strikeFrame(frames[nearest], 0.46, 0.56, clock);
      }

      const activeImgIdx = frames[front].img;
      if (activeImgIdx !== st.lastFrontImg) {
        st.lastFrontImg = activeImgIdx;
        const paneLabel =
          String(activeImgIdx + 1).padStart(2, "0") +
          " / " +
          String(n).padStart(2, "0");
        if (countRef.current) countRef.current.textContent = paneLabel;
        root.setAttribute("data-front-pane", String(activeImgIdx + 1));
        onActiveChangeRef.current?.(activeImgIdx);
      }

      gl.render(scene, camera);
      if (gl2) {
        pendingSync = gl2.fenceSync(gl2.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl2.flush();
      }
      scheduleNext();
    };

    const onVisibilityChange = () => {
      if (!document.hidden && visible && !raf && !timerId && !disposed) {
        last = performance.now();
        scheduleNext();
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !document.hidden && !raf && !timerId) {
        last = performance.now();
        scheduleNext();
      }
    });
    io.observe(canvas);
    scheduleNext();

    return () => {
      disposed = true;
      themeRigRef.current = null;
      focusHandlerRef.current = null;
      cancelAnimationFrame(raf);
      window.clearTimeout(timerId);
      if (gl2 && pendingSync) {
        gl2.deleteSync(pendingSync);
        pendingSync = null;
      }
      document.removeEventListener("visibilitychange", onVisibilityChange);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      io.disconnect();
      ro.disconnect();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", cancel);
      frames.forEach((f) => {
        f.hit?.shards.forEach((m) => m.geometry.dispose());
        f.hit?.crack.geometry.dispose();
        f.hit?.faceMat.dispose();
      });
      disposables.forEach((d) => d.dispose());
      envTex?.dispose();
      pmrem?.dispose();
      textures.forEach((t) => t.dispose());
      gl.dispose();
    };
  }, [mediaSignature, autoPlay]);

  return (
    <div
      ref={rootRef}
      data-testid="glass-gallery"
      data-theme={theme}
      data-front-pane="1"
      className={"hgg-root" + (className ? " " + className : "")}
      style={{ minHeight: height, height, ...style }}
    >
      {webglError ? (
        <div
          className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-3 lg:grid-cols-6"
          style={{ gridArea: "1 / 1 / 2 / 2", zIndex: 1 }}
        >
          {list.map((im, idx) => (
            <button
              key={`${im.src}-${idx}`}
              type="button"
              onClick={() => {
                onActiveChangeRef.current?.(idx);
                onSelectImageRef.current?.(idx);
              }}
              className="group relative aspect-[3/4] overflow-hidden rounded-xl border border-white/15 bg-black/15 text-left transition-transform hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff4829]"
            >
              <img
                src={galleryThumbnail(im.src, 480)}
                alt={im.alt ?? `Gallery plate ${idx + 1}`}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-150 group-hover:scale-105"
              />
              {im.alt && (
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent px-2.5 py-2 text-[11px] font-medium text-white">
                  {im.alt}
                </span>
              )}
            </button>
          ))}
        </div>
      ) : (
        <canvas ref={canvasRef} className="hgg-canvas" aria-hidden="true" />
      )}
      <div className="hgg-sheen" aria-hidden="true" />
      <div className="hgg-dock-wrap">
        <div className="hgg-copy">
          <div className="hgg-text">
            {eyebrow ? (
              <span className="hgg-eyebrow">
                <b aria-hidden="true">●</b>
                <span>{eyebrow}</span>
              </span>
            ) : null}
            <h3 className="hgg-title">{title}</h3>
            {caption ? <p className="hgg-caption">{caption}</p> : null}
          </div>
          <span className="hgg-count">
            <span className="hgg-count-dot" aria-hidden="true" />
            <span ref={countRef}>01 / {String(list.length).padStart(2, "0")}</span>
          </span>
        </div>
      </div>
      <ul className="hgg-sr">
        {list.map((im, i) => (
          <li key={i}>{im.alt ?? "Image " + (i + 1)}</li>
        ))}
      </ul>
    </div>
  );
}
