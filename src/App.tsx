import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  CalendarDays,
  Camera,
  HardHat,
  LayoutDashboard,
  Moon,
  Plane,
  PlaneTakeoff,
  Sun,
  X,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { ShaderAnimation } from "./components/ui/shader-animation";

const demos = [
  { name: "Cinematic Gold", icon: Camera },
  { name: "Airlines", icon: Plane },
  { name: "JetCrest", icon: PlaneTakeoff },
  { name: "GlobalBank", icon: LayoutDashboard },
  { name: "CoreOs", icon: HardHat },
  { name: "Ratw", icon: CalendarDays },
];

type Theme = "light" | "dark";
const INTRO_DURATION_MS = 2800;

function getInitialTheme(): Theme {
  const savedTheme = window.localStorage.getItem("showcase-theme");
  return savedTheme === "light" || savedTheme === "dark" ? savedTheme : "dark";
}

function getOrbitRadius() {
  if (window.innerWidth < 420) return 86;
  if (window.innerWidth < 700) return 105;
  return 126;
}

export default function App() {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);
  const [isOpen, setIsOpen] = useState(false);
  const [radius, setRadius] = useState(getOrbitRadius);
  const [pageLoaded, setPageLoaded] = useState(
    () => document.readyState === "complete",
  );
  const [shaderReady, setShaderReady] = useState(false);
  const [introFinished, setIntroFinished] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const markPageLoaded = () => setPageLoaded(true);
    window.addEventListener("load", markPageLoaded, { once: true });

    if (document.readyState === "complete") {
      markPageLoaded();
    }

    return () => window.removeEventListener("load", markPageLoaded);
  }, []);

  useEffect(() => {
    if (!pageLoaded || !shaderReady) return;

    const duration = shouldReduceMotion ? 700 : INTRO_DURATION_MS;
    const timeoutId = window.setTimeout(() => setIntroFinished(true), duration);
    return () => window.clearTimeout(timeoutId);
  }, [pageLoaded, shaderReady, shouldReduceMotion]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem("showcase-theme", theme);
  }, [theme]);

  useEffect(() => {
    const updateRadius = () => setRadius(getOrbitRadius());
    window.addEventListener("resize", updateRadius);
    return () => window.removeEventListener("resize", updateRadius);
  }, []);

  const toggleTheme = () => {
    setTheme((currentTheme) => (currentTheme === "light" ? "dark" : "light"));
  };

  const handleShaderReady = useCallback(() => setShaderReady(true), []);
  const handleShaderError = useCallback((error: Error) => {
    console.error(
      "The intro shader could not start; continuing to the showcase.",
      error,
    );
    setIntroFinished(true);
  }, []);

  return (
    <>
      {introFinished && (
        <main className="showcase-screen">
          <h1 className="visually-hidden">Landing Page Showcase</h1>

          <button
            className="theme-toggle"
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
            title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
          >
            {theme === "light" ? <Moon size={16} /> : <Sun size={16} />}
          </button>

          <div className="radial-menu">
            <nav
              className="menu-items"
              id="demo-links"
              aria-label="Demo landing pages"
              aria-hidden={!isOpen}
            >
              {demos.map((demo, index) => {
                const angle = (index / demos.length) * Math.PI * 2 - Math.PI / 2;
                const x = Math.cos(angle) * radius;
                const y = Math.sin(angle) * radius;
                const Icon = demo.icon;

                return (
                  <motion.a
                    className="demo-link"
                    href={`./demo${index + 1}/`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open ${demo.name} demo in a new tab`}
                    tabIndex={isOpen ? 0 : -1}
                    key={demo.name}
                    initial={false}
                    animate={{
                      x: isOpen ? x : 0,
                      y: isOpen ? y : 0,
                      opacity: isOpen ? 1 : 0,
                      scale: isOpen ? 1 : 0.45,
                    }}
                    transition={
                      shouldReduceMotion
                        ? { type: "tween", duration: 0.01 }
                        : {
                            type: "spring",
                            stiffness: 320,
                            damping: 26,
                            delay: isOpen
                              ? index * 0.035
                              : (demos.length - index) * 0.02,
                          }
                    }
                    whileHover={
                      shouldReduceMotion || !isOpen ? undefined : { scale: 1.12 }
                    }
                    style={{
                      marginLeft: -24,
                      marginTop: -24,
                      pointerEvents: isOpen ? "auto" : "none",
                    }}
                  >
                    <Icon size={16} strokeWidth={1.8} aria-hidden="true" />
                    <span className="demo-label">{demo.name}</span>
                  </motion.a>
                );
              })}
            </nav>

            <motion.button
              className="menu-toggle"
              type="button"
              onClick={() => setIsOpen((open) => !open)}
              aria-expanded={isOpen}
              aria-controls="demo-links"
              aria-label={isOpen ? "Close demo menu" : "Open demo menu"}
              whileHover={shouldReduceMotion ? undefined : { scale: 1.06 }}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.94 }}
              transition={{ type: "spring", stiffness: 340, damping: 24 }}
            >
              <AnimatePresence mode="wait" initial={false}>
                {isOpen ? (
                  <motion.span
                    key="close"
                    className="toggle-icon"
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.7 }}
                    transition={{ duration: 0.12 }}
                  >
                    <X size={18} strokeWidth={1.8} />
                  </motion.span>
                ) : (
                  <motion.span
                    key="menu"
                    className="toggle-icon"
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.7 }}
                    transition={{ duration: 0.12 }}
                  >
                    <span className="menu-glyph" aria-hidden="true">
                      <span />
                      <span />
                      <span />
                    </span>
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          </div>
        </main>
      )}

      <AnimatePresence>
        {pageLoaded && !introFinished && (
          <motion.div
            className="intro-overlay"
            key="shader-intro"
            initial={{ opacity: 1 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0.01 : 0.45 }}
            aria-hidden="true"
          >
            <ShaderAnimation
              theme={theme}
              onReady={handleShaderReady}
              onError={handleShaderError}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
