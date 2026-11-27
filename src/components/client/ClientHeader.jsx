
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { List, MagnifyingGlass, ShoppingCart, User, X } from "@phosphor-icons/react";
import logo from "../../assets/images/logo.png";
import { useAuth } from "../../hooks/useAuth";
import { useCart } from "../../hooks/useCart";

export default function ClientHeader({
  search = "",
  onSearchChange,
  searchLabel = "Pesquisar empresas",
}) {
  const { authUser, role, logout } = useAuth();
  const navigate = useNavigate();
  const [logoutError, setLogoutError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const { items } = useCart();
  const cartCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <header className="w-full border-b border-white/10 bg-[#090909] text-white">
      <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-5 px-5 py-5 sm:px-8 lg:py-7">
        {/* Menu e logo */}
        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="text-[#C39F20]"
          >
            {menuOpen ? <X size={30} /> : <List size={30} />}
          </button>

          <Link to="/">
            <img
              src={logo}
              alt="IParty"
              className="h-8 w-auto object-contain sm:h-12"
            />
          </Link>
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
        <div className="flex items-center gap-4 rounded-2xl bg-black px-3 py-3 text-[#C39F20] sm:min-w-[200px] sm:justify-center">
          <Link
            to="/carrinho"
            aria-label={`Carrinho, ${cartCount} itens`}
            title="Carrinho"
            className="relative text-2xl"
          >
            <ShoppingCart size={27} aria-hidden="true" />
            {cartCount > 0 && <span className="absolute -right-3 -top-3 min-w-5 rounded-full bg-[#C39F20] px-1 text-center text-xs font-bold text-black">{cartCount}</span>}
          </Link>

          <Link
            to={authUser ? role === "company" ? "/empresa/dashboard" : "/cliente/dashboard" : "/login"}
            aria-label="Minha conta"
            title="Minha conta"
            className="text-2xl"
          >
            <User size={27} aria-hidden="true" />
          </Link>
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
          {role === "client" && <Link to="/favoritos" className="ml-6 text-sm text-[#D4AF37]">Favoritos</Link>}
          {authUser && <button type="button" className="ml-6 text-sm text-[#D4AF37]" onClick={async () => {
            try { await logout(); setMenuOpen(false); navigate("/login"); }
            catch { setLogoutError("Não foi possível sair. Tente novamente."); }
          }}>Sair</button>}
          {logoutError && <p role="alert" className="mt-2 text-sm text-red-300">{logoutError}</p>}
        </nav>
      )}
    </header>
  );
}
