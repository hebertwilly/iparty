import { useRef, useState } from "react";
import { ArrowUpRight, List, X } from "@phosphor-icons/react";
import { Link } from "react-router-dom";
import logo from "../../assets/images/logo.png";

const sections = [
  ["categorias", "Categorias"],
  ["como-funciona", "Como funciona"],
  ["para-empresas", "Para empresas"],
];

function SectionLinks({ activeSection, onClose }) {
  return sections.map(([id, label]) => (
    <a key={id} href={"#" + id} aria-current={activeSection === id ? "location" : undefined} onClick={onClose}>
      {label}
    </a>
  ));
}

export default function Navbar({ activeSection }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef(null);
  const close = () => setOpen(false);

  function onKeyDown(event) {
    if (event.key === "Escape" && open) {
      close();
      trigger.current?.focus();
    }
  }

  return (
    <header className="landing-header" onKeyDown={onKeyDown}>
      <div className="landing-header-inner">
        <Link to="/" className="landing-brand" onClick={close} aria-label="IParty, início">
          <img src={logo} alt="" width="120" height="31" />
        </Link>
        <nav className="landing-desktop-nav" aria-label="Navegação principal">
          <div className="landing-header-actions">
            <Link to="/login" className="landing-button landing-register iparty-auth-button iparty-auth-button--outline" reloadDocument>Entrar</Link>
            <Link to="/cadastro/cliente" className="iparty-auth-link" reloadDocument>Criar conta</Link>
          </div>
          <div className="landing-header-sections">
            <Link to="/explorar" reloadDocument>Explorar empresas</Link>
            <SectionLinks activeSection={activeSection} />
          </div>
          <div className="landing-header-company">
            <Link to="/login" className="iparty-auth-link" reloadDocument>Login empresa</Link>
            <Link to="/cadastro/empresa" className="landing-button landing-register iparty-auth-button" reloadDocument>
              Criar conta empresa <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </nav>
        <button
          ref={trigger}
          type="button"
          className="landing-toggle"
          aria-label={open ? "Fechar menu" : "Abrir menu"}
          aria-expanded={open}
          aria-controls="landing-mobile-nav"
          onClick={() => setOpen(value => !value)}
        >
          {open ? <X size={23} aria-hidden="true" /> : <List size={23} aria-hidden="true" />}
        </button>
      </div>
      <nav id="landing-mobile-nav" className="landing-mobile-nav" aria-label="Navegação principal" inert={!open} data-open={open}>
        <div className="landing-mobile-clip">
          <div className="landing-shell landing-mobile-links">
            <Link to="/explorar" reloadDocument onClick={close}>Explorar empresas <ArrowUpRight size={18} aria-hidden="true" /></Link>
            <SectionLinks activeSection={activeSection} onClose={close} />
            <Link to="/login" className="iparty-auth-button iparty-auth-button--outline" reloadDocument onClick={close}>Entrar</Link>
            <Link to="/cadastro/cliente" className="iparty-auth-link" reloadDocument onClick={close}>Criar conta</Link>
            <Link to="/cadastro/empresa" className="iparty-auth-button" reloadDocument onClick={close}>Criar conta empresa</Link>
          </div>
        </div>
      </nav>
    </header>
  );
}
