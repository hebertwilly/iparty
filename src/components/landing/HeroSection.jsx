import { ArrowDown, ArrowRight, ArrowUpRight, Compass } from "@phosphor-icons/react";
import { Link } from "react-router-dom";
import heroImage from "../../assets/images/hero-party.jpg";

export default function HeroSection() {
  return (
    <section className="landing-hero" aria-labelledby="landing-title" data-section="">
      <div className="landing-hero-art" aria-hidden="true">
        <img src={heroImage} alt="" width="1440" height="617" fetchPriority="high" />
        <div className="landing-hero-shade" />
        <div className="landing-hero-light" />
      </div>
      <div className="landing-shell landing-hero-inner">
        <div className="landing-hero-copy">
          <p className="landing-kicker landing-hero-enter">Marketplace de festas e eventos</p>
          <h1 id="landing-title" className="landing-hero-enter">
            Encontre fornecedores<br className="landing-hero-break" /> para o seu <em>evento.</em>
          </h1>
          <p className="landing-hero-description landing-hero-enter">
            De buffets a DJs, descubra empresas perto de você e reúna os serviços que seu evento precisa em um só lugar.
          </p>
          <div className="landing-hero-actions landing-hero-enter">
            <Link to="/explorar" reloadDocument className="landing-button landing-button-gold">
              Explorar empresas <ArrowRight size={20} aria-hidden="true" />
            </Link>
            <Link to="/cadastro/empresa" reloadDocument className="landing-button landing-button-outline">
              Cadastrar minha empresa <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <p className="landing-hero-note landing-hero-enter"><Compass size={18} aria-hidden="true" /> Explore o catálogo sem cadastro.</p>
        </div>
        <a href="#categorias" className="landing-hero-scroll" aria-label="Rolar para categorias">
          <ArrowDown size={20} aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
