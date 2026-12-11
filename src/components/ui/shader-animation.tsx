import { useEffect, useRef } from "react";
import * as THREE from "three";

type Theme = "light" | "dark";

type ShaderAnimationProps = {
  theme: Theme;
  onReady: () => void;
  onError: (error: Error) => void;
};

const palettes = {
  dark: {
    background: "#080808",
    primary: "#b7c58d",
    accent: "#e5e9d8",
  },
  light: {
    background: "#f4f4f2",
    primary: "#68744e",
    accent: "#a1aa87",
  },
};

const vertexShader = `
  void main() {
    gl_Position = vec4(position, 1.0);
  }
`;

const fragmentShader = `
  precision highp float;

  uniform vec2 uResolution;
  uniform float uTime;
  uniform vec3 uBackground;
  uniform vec3 uPrimary;
  uniform vec3 uAccent;

  void main() {
    vec2 uv = (gl_FragCoord.xy * 2.0 - uResolution) /
      min(uResolution.x, uResolution.y);
    float radius = length(uv);
    float angle = atan(uv.y, uv.x);

    float drift = sin(angle * 3.0 + uTime * 0.18) * 0.12
      + cos(angle * 5.0 - uTime * 0.13) * 0.035;
    float waveA = sin((radius + drift) * 20.0 - uTime * 0.75);
    float waveB = sin(radius * 11.5
      + sin(angle * 4.0 + uTime * 0.16) * 0.42
      + uTime * 0.44);

    float ringsA = 1.0 - smoothstep(0.0, 0.12, abs(waveA));
    float ringsB = 1.0 - smoothstep(0.0, 0.10, abs(waveB));
    float spokes = pow(max(0.0, cos(angle * 3.0 - uTime * 0.1)), 16.0)
      * exp(-radius * 0.25);
    float vignette = 1.0 - smoothstep(0.2, 1.8, radius);
    float intensity = (ringsA * 0.19 + ringsB * 0.13 + spokes * 0.15)
      * (0.48 + vignette * 0.52);

    vec3 color = mix(uBackground, uPrimary, intensity);
    color += uAccent * ringsB * 0.045;
    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export function ShaderAnimation({
  theme,
  onReady,
  onError,
}: ShaderAnimationProps) {
  const containerRef = useRef<HTMLDivElement>(null);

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
      uTime: { value: 0 },
      uResolution: { value: new THREE.Vector2(1, 1) },
      uBackground: { value: new THREE.Color(palette.background) },
      uPrimary: { value: new THREE.Color(palette.primary) },
      uAccent: { value: new THREE.Color(palette.accent) },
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
      uniforms.uResolution.value.set(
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
      uniforms.uTime.value = reducedMotion ? 0 : (now - startedAt) / 1000;
      renderer.render(scene, camera);

      if (!hasReportedReady) {
        hasReportedReady = true;
        onReady();
      }

      if (!reducedMotion) {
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
