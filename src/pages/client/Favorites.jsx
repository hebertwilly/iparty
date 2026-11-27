import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ClientHeader from "../../components/client/ClientHeader";
import { useAuth } from "../../hooks/useAuth";
import { listFavorites, setFavorite } from "../../services/social/socialService";
import { getActiveCompanyById } from "../../services/companies/companyService";

function FavoriteList({ uid }) {
  const [result, setResult] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const [removing, setRemoving] = useState(null);
  const [error, setError] = useState("");
  const current = result?.attempt === attempt ? result : null;

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const ids = await listFavorites(uid);
        const companies = await Promise.allSettled(ids.map(getActiveCompanyById));
        if (active) setResult({
          attempt,
          items: ids.map((id, index) => ({ id, company: companies[index].value, failed: companies[index].status === "rejected" })),
        });
      } catch {
        if (active) setResult({ attempt, failed: true });
      }
    }
    load();
    return () => { active = false; };
  }, [attempt, uid]);

  async function remove(id) {
    if (removing) return;
    setRemoving(id);
    setError("");
    try {
      await setFavorite(uid, id, false);
      setResult({ attempt, items: current.items.filter(item => item.id !== id) });
    } catch {
      setError("Não foi possível remover o favorito. Tente novamente.");
    } finally {
      setRemoving(null);
    }
  }

  if (!current) return <p role="status" className="mt-6">Carregando favoritos...</p>;
  if (current.failed) return (
    <div className="mt-6">
      <p role="alert" className="text-red-300">Não foi possível carregar os favoritos.</p>
      <button type="button" onClick={() => setAttempt(value => value + 1)} className="mt-2 underline">
        Recarregar favoritos
      </button>
    </div>
  );

  return (
    <>
      {error && <p role="alert" className="mt-4 text-red-300">{error}</p>}
      {!current.items.length && <p className="mt-6">Você ainda não tem favoritos.</p>}
      {current.items.map(({ id, company, failed }) => (
        <article key={id} className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/20 p-4">
          {company
            ? <Link className="min-w-0 break-words text-[#D4AF37] underline" to={"/empresas/" + encodeURIComponent(company.slug)}>{company.companyName}</Link>
            : <span>{failed ? "Não foi possível carregar esta empresa." : "Empresa indisponível"}</span>}
          <button type="button" disabled={!!removing} onClick={() => remove(id)} className="text-red-300">
            {id === removing ? "Removendo..." : "Remover"}
          </button>
        </article>
      ))}
    </>
  );
}

export default function Favorites() {
  const { authUser } = useAuth();
  return (
    <main className="min-h-screen bg-black text-white">
      <ClientHeader />
      <section className="mx-auto max-w-4xl p-6">
        <h1 className="text-3xl font-bold">Meus favoritos</h1>
        {authUser && <FavoriteList key={authUser.uid} uid={authUser.uid} />}
      </section>
    </main>
  );
}
