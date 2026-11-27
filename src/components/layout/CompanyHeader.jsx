import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  MagnifyingGlass,
  SignOut,
  UserCircle,
  House,
  Images,
  ClipboardText,
} from "@phosphor-icons/react";

import logo from "../../assets/images/logo.png";
import { useAuth } from "../../hooks/useAuth";
import BrandLink from "./BrandLink";

export default function CompanyHeader({
  searchValue = "",
  onSearchChange = () => {},
  searchPlaceholder = "Pesquisar",
  showSearch = true,
}) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [logoutError, setLogoutError] = useState("");

  async function signOut() {
    try {
      await logout();
      navigate("/explorar", { replace: true });
    } catch {
      setLogoutError("Não foi possível sair. Tente novamente.");
    }
  }

  return (
    <header className="bg-[#0F0F0F] border-b border-[#C39F20]/10 px-5 py-5 flex flex-col gap-4 items-center justify-between md:h-[118px] md:flex-row md:px-14 md:py-0">
      <div className="flex items-center gap-10">
        <div className="flex items-center gap-5">

          <BrandLink>
            <img
              src={logo}
              alt="I Party"
              className="h-9 w-auto shrink-0 object-contain sm:h-10"
            />
          </BrandLink>
        </div>

        {showSearch && (
          <div className="hidden md:flex items-center w-[355px] h-[42px] border-2 border-[#C39F20] rounded-full px-5">
            <MagnifyingGlass size={22} className="text-[#C39F20]" />

            <input
              type="text"
              value={searchValue}
              onChange={(event) => {
                onSearchChange(event.target.value);
              }}
              placeholder={searchPlaceholder}
              className="ml-3 bg-transparent outline-none text-sm text-white placeholder:text-white/80 flex-1"
            />
          </div>
        )}
      </div>

      <nav className="h-[58px] px-7 rounded-2xl bg-black flex items-center gap-6">
        <NavButton
          to="/empresa/dashboard"
          icon={<House size={25} />}
          label="Dashboard"
        />

        <NavButton
          to="/empresa/produtos"
          icon={<ClipboardText size={25} />}
          label="Produtos"
        />

        <NavButton
          to="/empresa/galeria"
          icon={<Images size={25} />}
          label="Galeria"
        />

        <Link
          to="/empresa/perfil"
          className="text-[#C39F20] hover:opacity-70 transition"
          title="Minha conta"
        >
          <UserCircle size={29} />
        </Link>

        <button
          type="button"
          onClick={signOut}
          className="text-[#C39F20] cursor-pointer hover:opacity-70 transition"
          title="Sair"
        >
          <SignOut size={27} />
        </button>

      </nav>
      {logoutError && <p role="alert" className="text-sm text-red-300">{logoutError}</p>}
    </header>
  );
}

function NavButton({ to, icon, label }) {
  return (
    <Link
      to={to}
      title={label}
      className="text-[#C39F20] hover:opacity-70 transition"
    >
      {icon}
    </Link>
  );
}
