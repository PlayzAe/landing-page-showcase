import { useEffect, useRef } from "react";
import * as THREE from "three";

type Theme = "light" | "dark";

type ShaderAnimationProps = {
  theme: Theme;
  isPlaying: boolean;
  onReady: () => void;
  onError: (error: Error) => void;
};

const palettes = {
  dark: {
    background: "#080808",
    tint: [1, 1, 1],
    lightMode: 0,
  },
  light: {
    background: "#f4f4f2",
    tint: [0.82, 0.62, 0.48],
    lightMode: 1,
  },
} as const;

const vertexShader = `
  void main() {
    gl_Position = vec4(position, 1.0);
  }
`;

const fragmentShader = `
  #define TWO_PI 6.2831853072
  #define PI 3.14159265359

  precision highp float;
  uniform vec2 resolution;
  uniform float time;
  uniform vec3 backgroundColor;
  uniform vec3 tint;
  uniform float lightMode;

  void main(void) {
    vec2 uv = (gl_FragCoord.xy * 2.0 - resolution.xy) /
      min(resolution.x, resolution.y);
    float t = time * 0.05;
    float lineWidth = 0.002;

    float radius = length(uv);
    float diagonalOffset = mod(uv.x + uv.y, 0.2);
    float red = 0.0;
    float green = 0.0;
    float blue = 0.0;
    for (int i = 0; i < 5; i++) {
      float weight = lineWidth * float(i * i);
      float offset = float(i) * 0.01;
      red += weight / max(
        abs(fract(t + offset) * 5.0 - radius + diagonalOffset),
        0.0005
      );
      green += weight / max(
        abs(fract(t - 0.01 + offset) * 5.0 - radius + diagonalOffset),
        0.0005
      );
      blue += weight / max(
        abs(fract(t - 0.02 + offset) * 5.0 - radius + diagonalOffset),
        0.0005
      );
    }

    vec3 streaks = clamp(vec3(red, green, blue), 0.0, 1.0);
    vec3 color = backgroundColor + streaks * tint;
    if (lightMode > 0.5) {
      color = backgroundColor - streaks * tint;
    }

    gl_FragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export function ShaderAnimation({
  theme,
  isPlaying,
  onReady,
  onError,
}: ShaderAnimationProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const isPlayingRef = useRef(isPlaying);
  isPlayingRef.current = isPlaying;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) {
      onError(new Error("The intro animation container is unavailable."));
      return;
    }

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const palette = palettes[theme];
    let renderer: THREE.WebGLRenderer;

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        powerPreference: "low-power",
      });
    } catch (error) {
      onError(
        error instanceof Error
          ? error
          : new Error("WebGL could not initialize the intro animation."),
      );
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    container.appendChild(renderer.domElement);

    const camera = new THREE.Camera();
    const scene = new THREE.Scene();
    const geometry = new THREE.PlaneGeometry(2, 2);
    const uniforms = {
      time: { value: 1 },
      resolution: { value: new THREE.Vector2(1, 1) },
      backgroundColor: { value: new THREE.Color(palette.background) },
      tint: {
        value: new THREE.Vector3(...palette.tint),
      },
      lightMode: { value: palette.lightMode },
    };
    const material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader,
      depthTest: false,
      depthWrite: false,
    });

    scene.add(new THREE.Mesh(geometry, material));

    const resize = () => {
      const width = Math.max(1, container.clientWidth);
      const height = Math.max(1, container.clientHeight);
      renderer.setSize(width, height, false);
      uniforms.resolution.value.set(
        renderer.domElement.width,
        renderer.domElement.height,
      );
    };

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      onError(new Error("The WebGL context was lost during the intro."));
    };

    let animationFrameId = 0;
    let hasReportedReady = false;
    const startedAt = performance.now();
    const renderFrame = (now: number) => {
      if (!isPlayingRef.current) return;

      uniforms.time.value = reducedMotion ? 1 : 1 + (now - startedAt) * 0.0051;
      renderer.render(scene, camera);

      if (!hasReportedReady) {
        hasReportedReady = true;
        onReady();
      }

      if (!reducedMotion && isPlayingRef.current) {
        animationFrameId = window.requestAnimationFrame(renderFrame);
      }
    };

    resize();
    window.addEventListener("resize", resize);
    renderer.domElement.addEventListener("webglcontextlost", handleContextLost);
    const resizeObserver =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(resize);
    resizeObserver?.observe(container);
    renderFrame(startedAt);

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", resize);
      renderer.domElement.removeEventListener(
        "webglcontextlost",
        handleContextLost,
      );
      resizeObserver?.disconnect();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [theme, onError, onReady]);

  return (
    <div
      ref={containerRef}
      className="shader-animation"
      style={{ backgroundColor: palettes[theme].background }}
    />
  );
}
