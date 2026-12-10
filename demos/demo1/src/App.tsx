import Hero from "./components/Hero";
import { DemoStrip, WorkSection, AboutSection, ProcessSection } from "./components/Site";
import Footer from "./components/Footer";

export default function App() {
  return (
    <main id="top" className="bg-[#2b3342] text-[#f0f0ee]">
      <Hero />
      <DemoStrip />
      <WorkSection />
      <AboutSection />
      <ProcessSection />
      <Footer />
    </main>
  );
}
