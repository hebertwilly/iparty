import { ChatCircleDots, Compass, ListMagnifyingGlass } from "@phosphor-icons/react";

const steps = [
  [Compass, "Descubra empresas", "Escolha sua região e veja os fornecedores disponíveis para o seu evento."],
  [ListMagnifyingGlass, "Compare os serviços", "Consulte os perfis, confira os portfólios e reúna os itens de que precisa."],
  [ChatCircleDots, "Solicite um orçamento", "Entre na sua conta para montar a mensagem. Combine valores e disponibilidade diretamente pelo WhatsApp."],
];

export default function HowItWorksSection() {
  return (
    <section id="como-funciona" className="landing-how landing-section" tabIndex={-1} aria-labelledby="landing-how-title" data-section="como-funciona">
      <div className="landing-shell">
        <div className="landing-section-heading" data-reveal="from-left">
          <div>
            <p className="landing-kicker">Como funciona</p>
            <h2 id="landing-how-title">Do catálogo ao orçamento</h2>
          </div>
        </div>
        <ol className="landing-steps">
          {steps.map(([Icon, title, description], index) => (
            <li key={title} data-reveal style={{ "--reveal-delay": index * 110 + "ms" }}>
              <div className="landing-step-top"><Icon size={26} weight="duotone" aria-hidden="true" /><span aria-hidden="true">0{index + 1}</span></div>
              <h3>{title}</h3>
              <p>{description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
