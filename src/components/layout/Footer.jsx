import { ArrowUp, ArrowUpRight } from "@phosphor-icons/react";
import { Link } from "react-router-dom";
import logo from "../../assets/images/logo.png";

export default function Footer() {
  return (
    <footer className="landing-footer">
      <div className="landing-shell">
        <div className="landing-footer-main">
          <div>
            <img src={logo} alt="IParty" width="120" height="31" />
            <p>O marketplace de fornecedores para festas e eventos.</p>
          </div>
          <nav aria-label="Rodapé">
            <Link to="/explorar" reloadDocument>Explorar empresas <ArrowUpRight size={14} aria-hidden="true" /></Link>
            <Link to="/login" reloadDocument>Entrar</Link>
            <Link to="/cadastro/cliente" reloadDocument>Criar conta</Link>
            <Link to="/cadastro/empresa" reloadDocument>Cadastrar empresa</Link>
          </nav>
        </div>
        <div className="landing-footer-end">
          <p>© {new Date().getFullYear()} IParty</p>
          <a href="#conteudo">Voltar ao início <ArrowUp size={15} aria-hidden="true" /></a>
        </div>
      </div>
    </footer>
  );
}
