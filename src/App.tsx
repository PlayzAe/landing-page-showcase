import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowUpRight, Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

const demos = [
  {
    number: "01",
    name: "Cinematic Gold",
    description: "A visual archive shaped by light, texture, and motion.",
    category: "Creative portfolio",
  },
  {
    number: "02",
    name: "Airlines",
    description: "A cinematic travel concept for considered journeys.",
    category: "Travel",
  },
  {
    number: "03",
    name: "JetCrest",
    description: "A composed introduction to private aviation.",
    category: "Aviation",
  },
  {
    number: "04",
    name: "GlobalBank",
    description: "A project management concept for focused teams.",
    category: "Product",
  },
  {
    number: "05",
    name: "CoreOs",
    description: "A responsive materials supplier concept.",
    category: "Construction",
  },
  {
    number: "06",
    name: "Ratw",
    description: "A calm planner concept for everyday priorities.",
    category: "Productivity",
  },
];

type Theme = "light" | "dark";

function getInitialTheme(): Theme {
  const savedTheme = window.localStorage.getItem("showcase-theme");

  if (savedTheme === "light" || savedTheme === "dark") {
    return savedTheme;
  }

  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

export default function App() {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem("showcase-theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((currentTheme) => (currentTheme === "light" ? "dark" : "light"));
  };

  return (
    <div className="site-shell">
      <header className="site-header">
        <nav className="navigation" aria-label="Main navigation">
          <a className="wordmark" href="./" aria-label="Landing Page Showcase home">
            <span className="wordmark-mark" aria-hidden="true">
              L
            </span>
            <span>Showcase</span>
          </a>
          <a className="navigation-link" href="#demos">
            Demos
          </a>
          <button
            className="theme-toggle"
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
            title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
          >
            {theme === "light" ? <Moon size={17} /> : <Sun size={17} />}
          </button>
        </nav>
      </header>

      <main>
        <section className="intro" aria-labelledby="page-title">
          <p className="eyebrow">
            <span className="eyebrow-dot" aria-hidden="true" />
            A collection of six web concepts
          </p>
          <h1 id="page-title">
            I make landing pages
            <br />
            <span>for the ideas I explore.</span>
          </h1>
          <p className="intro-copy">
            I gathered six independent demo sites here. Pick one to open its own
            page.
          </p>
          <a className="browse-link" href="#demos">
            Browse the demos <ArrowDown size={16} aria-hidden="true" />
          </a>
        </section>

        <section className="demos-section" id="demos" aria-labelledby="demos-title">
          <div className="section-heading">
            <div>
              <p className="section-kicker">The collection</p>
              <h2 id="demos-title">Six small worlds.</h2>
            </div>
            <span className="section-count">01 — 06</span>
          </div>

          <div className="demo-list">
            {demos.map((demo, index) => (
              <motion.a
                className="demo-card"
                href={`./demo${index + 1}/`}
                target="_blank"
                rel="noreferrer"
                aria-label={`Open ${demo.name}, demo ${demo.number}, in a new tab`}
                key={demo.number}
                initial={
                  shouldReduceMotion ? false : { opacity: 0, y: 14 }
                }
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: shouldReduceMotion ? 0 : 0.4,
                  delay: shouldReduceMotion ? 0 : index * 0.04,
                }}
                whileHover={shouldReduceMotion ? undefined : { y: -3 }}
              >
                <span className="demo-number">{demo.number}</span>
                <span className="demo-copy">
                  <span className="demo-name">{demo.name}</span>
                  <span className="demo-description">{demo.description}</span>
                </span>
                <span className="demo-category">{demo.category}</span>
                <ArrowUpRight
                  className="demo-arrow"
                  size={18}
                  aria-hidden="true"
                />
              </motion.a>
            ))}
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <span>I made this collection to share my landing page demos.</span>
        <a href="#page-title">Back to top</a>
      </footer>
    </div>
  );
}
