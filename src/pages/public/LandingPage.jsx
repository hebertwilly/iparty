import { useEffect, useRef, useState } from "react";
import { useNavigationType } from "react-router-dom";
import Navbar from "../../components/layout/Navbar";
import HeroSection from "../../components/landing/HeroSection";
import HowItWorksSection from "../../components/landing/HowItWorksSection";
import CategoriesSection from "../../components/landing/CategoriesSection";
import PartnerSection from "../../components/landing/PartnerCtaSection";
import Footer from "../../components/layout/Footer";
import "./landing.css";

const revealThreshold = 0.12;

export default function LandingPage() {
  const page = useRef(null);
  const [activeSection, setActiveSection] = useState("");
  const navigationType = useNavigationType();

  useEffect(() => {
    if (navigationType !== "POP" && !window.location.hash) {
      window.scrollTo({ top: 0, behavior: "instant" });
    }

    if (typeof IntersectionObserver !== "function" || !page.current) return;
    const root = page.current;
    const visibleSections = new Map();
    const sectionObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          visibleSections.set(entry.target, entry.intersectionRect.height);
        } else {
          visibleSections.delete(entry.target);
        }
      }
      const [current] = [...visibleSections].sort(([, first], [, second]) => second - first);
      setActiveSection(current?.[0].dataset.section ?? "");
    }, { rootMargin: "-84px 0px -72px 0px", threshold: [0, .15, .35, .6, .85, 1] });
    root.querySelectorAll("[data-section]").forEach(section => sectionObserver.observe(section));

    const revealObserver = new IntersectionObserver((entries, observer) => {
      for (const { intersectionRatio, isIntersecting, target } of entries) {
        if (!isIntersecting || intersectionRatio < revealThreshold) continue;
        target.dataset.entered = "";
        observer.unobserve(target);
      }
    }, { rootMargin: "-76px 0px -12px 0px", threshold: revealThreshold });
    root.querySelectorAll("[data-reveal]").forEach(element => revealObserver.observe(element));

    return () => {
      sectionObserver.disconnect();
      revealObserver.disconnect();
    };
  }, [navigationType]);

  return (
    <div ref={page} className="landing-page">
      <a href="#conteudo" className="landing-skip">Ir para o conteúdo</a>
      <Navbar activeSection={activeSection} />
      <main id="conteudo" tabIndex={-1}>
        <HeroSection />
        <CategoriesSection />
        <HowItWorksSection />
        <PartnerSection />
      </main>
      <Footer />
    </div>
  );
}
