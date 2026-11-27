import { Component } from "react";
import { Link } from "react-router-dom";

export default class RouteErrorBoundary extends Component {
  state = { failed: false, locationKey: this.props.locationKey };

  static getDerivedStateFromProps({ locationKey }, state) {
    return locationKey === state.locationKey ? null : { failed: false, locationKey };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    const { children, profileModuleUnavailable } = this.props;
    if (!this.state.failed && !profileModuleUnavailable) return children;

    return (
      <main className="grid min-h-screen place-items-center bg-black px-6 text-white">
        <section className="max-w-md space-y-5">
          <h1 className="text-2xl font-bold" role="alert">Não foi possível carregar esta página.</h1>
          <p>Atualize para tentar carregar a versão mais recente do IParty.</p>
          <div className="flex flex-wrap items-center gap-4">
            <button type="button" className="rounded-lg bg-[#D4AF37] px-4 py-2 font-semibold text-black"
              onClick={() => window.location.reload()}>
              Atualizar página
            </button>
            {!profileModuleUnavailable && <Link className="underline" to="/">Ir para a página inicial</Link>}
          </div>
        </section>
      </main>
    );
  }
}
