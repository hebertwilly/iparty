import { ArrowUpRight, Check } from "@phosphor-icons/react";
import { Link } from "react-router-dom";
import partnerImage from "../../assets/images/company-section.jpg";

export default function PartnerSection() {
  return (
    <section id="para-empresas" className="landing-partner landing-section" tabIndex={-1} aria-labelledby="landing-partner-title" data-section="para-empresas">
      <div className="landing-shell landing-partner-grid">
        <div className="landing-partner-photo" data-reveal="from-left">
          <img src={partnerImage} width="1440" height="466" alt="" loading="lazy" decoding="async" />
        </div>
        <div className="landing-partner-copy" data-reveal="from-right">
          <p className="landing-kicker">Para empresas</p>
          <h2 id="landing-partner-title">Seu trabalho merece ser encontrado.</h2>
          <p>Mostre o que sua empresa oferece a quem já está planejando uma festa ou evento.</p>
          <ul>
            <li><Check aria-hidden="true" /> Divulgue seus produtos e serviços</li>
            <li><Check aria-hidden="true" /> Apresente os eventos do seu portfólio</li>
            <li><Check aria-hidden="true" /> Receba contatos pelo WhatsApp</li>
          </ul>
          <Link to="/cadastro/empresa" reloadDocument className="landing-button landing-button-gold">
            Cadastrar minha empresa <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
