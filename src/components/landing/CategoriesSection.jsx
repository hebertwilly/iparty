import {
  ArrowUpRight, BeerStein, FlowerLotus, ForkKnife, Hamburger,
  Headphones, MapPin, Martini, Microphone, Shield, Sparkle,
} from "@phosphor-icons/react";
import { Link } from "react-router-dom";

const categories = [
  [ForkKnife, "Buffets"], [FlowerLotus, "Decoração"], [Headphones, "DJs"],
  [MapPin, "Locais para eventos"], [Martini, "Bartenders"], [Microphone, "Música ao vivo"],
  [BeerStein, "Adegas"], [Hamburger, "Comida"], [Sparkle, "Cerimonial"], [Shield, "Segurança"],
];

export default function CategoriesSection() {
  return (
    <section id="categorias" className="landing-categories landing-section" tabIndex={-1} aria-labelledby="landing-categories-title" data-section="categorias">
      <div className="landing-shell">
        <div className="landing-section-heading" data-reveal>
          <div>
            <p className="landing-kicker">Categorias</p>
            <h2 id="landing-categories-title">O que o seu evento precisa?</h2>
          </div>
          <Link to="/explorar" reloadDocument className="landing-text-link">
            Ver catálogo <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
        </div>
        <ul className="landing-category-grid">
          {categories.map(([Icon, name], index) => (
            <li key={name} data-reveal style={{ "--reveal-delay": (index % 5) * 65 + "ms" }}>
              <Icon size={26} weight="duotone" aria-hidden="true" />
              <span>{name}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
