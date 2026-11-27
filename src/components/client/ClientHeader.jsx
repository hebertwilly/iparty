
import { useId, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Heart, List, MagnifyingGlass, ShoppingCart, User, X } from "@phosphor-icons/react";
import logo from "../../assets/images/logo.png";
import { useAuth } from "../../hooks/useAuth";
import { useCart } from "../../hooks/useCart";
import BrandLink from "../layout/BrandLink";

export default function ClientHeader({
  search = "",
  onSearchChange,
  searchLabel = "Pesquisar empresas",
}) {
  const { authUser, role, loadingAuth, logout } = useAuth();
  const navigate = useNavigate();
  const [logoutError, setLogoutError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const accountTrigger = useRef(null);
  const accountId = useId();
  const { items } = useCart();
  const cartCount = items.reduce((sum, item) => sum + item.quantity, 0);

  async function signOut() {
    setLogoutError("");
    try {
      await logout();
      setMenuOpen(false);
      setAccountOpen(false);
      navigate("/explorar", { replace: true });
    } catch {
      setLogoutError("Não foi possível sair. Tente novamente.");
    }
  }

  return (
    <header className="w-full border-b border-white/10 bg-[#090909] text-white">
      <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-2 px-4 py-5 sm:gap-5 sm:px-8 lg:py-7">
        {/* Menu e logo */}
        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
            aria-expanded={menuOpen}
            onClick={() => { setAccountOpen(false); setMenuOpen((prev) => !prev); }}
            className="text-[#C39F20]"
          >
            {menuOpen ? <X size={30} /> : <List size={30} />}
          </button>

          <BrandLink>
            <img
              src={logo}
              alt="IParty"
              className="h-8 w-auto object-contain sm:h-12"
            />
          </BrandLink>
        </div>

        {/* Pesquisa */}
        {onSearchChange && <div className="hidden w-full max-w-[355px] items-center rounded-2xl border-2 border-[#C39F20] px-4 py-2 md:flex">
          <MagnifyingGlass size={20} className="mr-3 text-[#C39F20]" aria-hidden="true" />

          <input
            type="search"
            placeholder="Pesquisar"
            aria-label={searchLabel}
            value={search}
            onChange={(event) =>
              onSearchChange?.(event.target.value)
            }
            className="w-full bg-transparent text-sm text-white outline-none placeholder:text-gray-400"
          />
        </div>

        }
        {/* Carrinho e conta */}
        <div className="flex items-center gap-2 rounded-2xl bg-black px-2 py-3 text-[#C39F20] sm:min-w-[200px] sm:justify-center sm:gap-4 sm:px-3">
          {role === "client" && (
            <Link to="/favoritos" aria-label="Favoritos" title="Favoritos" className="grid min-h-9 min-w-9 place-items-center rounded-md focus-visible:outline-2 focus-visible:outline-[#D4AF37]">
              <Heart size={26} aria-hidden="true" />
            </Link>
          )}
          <Link
            to="/carrinho"
            aria-label={`Carrinho, ${cartCount} itens`}
            title="Carrinho"
            className="relative text-2xl"
          >
            <ShoppingCart size={27} aria-hidden="true" />
            {cartCount > 0 && <span className="absolute -right-3 -top-3 min-w-5 rounded-full bg-[#C39F20] px-1 text-center text-xs font-bold text-black">{cartCount}</span>}
          </Link>

          {role === "client" ? (
            <div className="relative" onKeyDown={event => {
              if (event.key === "Escape" && accountOpen) {
                setAccountOpen(false);
                accountTrigger.current?.focus();
              }
            }}>
              <button ref={accountTrigger} type="button" aria-label="Meu perfil" title="Meu perfil"
                aria-expanded={accountOpen} aria-controls={accountId}
                className="grid min-h-9 min-w-9 place-items-center rounded-md focus-visible:outline-2 focus-visible:outline-[#D4AF37]"
                onClick={() => { setMenuOpen(false); setAccountOpen(value => !value); }}>
                <User size={27} aria-hidden="true" />
              </button>
              <nav id={accountId} aria-label="Minha conta" hidden={!accountOpen}
                className="absolute right-0 top-full z-30 mt-2 min-w-52 rounded-xl border border-white/20 bg-[#111111] p-2 text-sm">
                <Link to="/explorar" className="block rounded-lg px-3 py-2 hover:bg-white/10" onClick={() => setAccountOpen(false)}>Explorar empresas</Link>
                <Link to="/carrinho" className="block rounded-lg px-3 py-2 hover:bg-white/10" onClick={() => setAccountOpen(false)}>Meu carrinho</Link>
                <button type="button" className="w-full rounded-lg px-3 py-2 text-left hover:bg-white/10" onClick={signOut}>Sair</button>
              </nav>
            </div>
          ) : loadingAuth ? (
            <span aria-busy="true"><User size={27} aria-hidden="true" /></span>
          ) : (
            <Link to={role === "company" ? "/empresa/dashboard" : "/login"} aria-label="Minha conta"
              title="Minha conta" className="text-2xl">
              <User size={27} aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>

      {/* Pesquisa no mobile */}
      {onSearchChange && <div className="px-6 pb-5 md:hidden">
        <input
          type="search"
          placeholder={searchLabel}
          aria-label={searchLabel}
          value={search}
          onChange={(event) =>
            onSearchChange?.(event.target.value)
          }
          className="w-full rounded-xl border border-[#D4AF37] bg-black px-4 py-3 text-sm outline-none"
        />
      </div>

      }
      {/* Menu: estrutura inicial */}
      {menuOpen && (
        <nav className="border-t border-white/10 bg-[#111111] px-6 py-4">
          <Link
            to="/explorar"
            onClick={() => setMenuOpen(false)}
            className="text-sm hover:text-[#D4AF37]"
          >
            Explorar empresas
          </Link>
          {authUser && <button type="button" className="ml-6 text-sm text-[#D4AF37]" onClick={signOut}>Sair</button>}
        </nav>
      )}
      {logoutError && <p role="alert" className="px-6 pb-3 text-sm text-red-300">{logoutError}</p>}
    </header>
  );
}
