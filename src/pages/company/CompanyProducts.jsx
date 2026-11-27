import { getMediaUrl } from "../../utils/mediaUrl";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import { Link } from "react-router-dom";
import { useMemo, useState } from "react";
import {
  Plus,
  PencilSimple,
  Trash,
  Power,
} from "@phosphor-icons/react";

import { useAuth } from "../../hooks/useAuth";
import { useProducts } from "../../hooks/useProducts";
import CompanyHeader from "../../components/layout/CompanyHeader";
import { COMPANY_CATEGORIES } from "../../utils/constants/companyCategories";

export default function CompanyProducts() {
  const { authUser } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  
  const {
    products,
    loadingProducts,
    productsError,
    changeProductStatus,
    removeProduct,
  } = useProducts(authUser?.uid);

  

  const filteredProducts = useMemo(() => {
    const term = searchTerm.toLowerCase().trim();

    if (!term) return products;

    return products.filter((product) => {
      const categoriesText =
        product.categories?.join(" ") || "";

      return (
        product.title?.toLowerCase().includes(term) ||
        product.description?.toLowerCase().includes(term) ||
        categoriesText.toLowerCase().includes(term) ||
        product.pricing?.label?.toLowerCase().includes(term)
      );
    });
  }, [products, searchTerm]);

  if (loadingProducts) {
    return (
      <main className="min-h-screen bg-[#111111] text-white">
        <CompanyHeader searchValue={searchTerm} onSearchChange={setSearchTerm} searchPlaceholder="Pesquisar produto"/>
        <div className="min-h-[calc(100vh-56px)] flex items-center justify-center">
          Carregando produtos...
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#000000] text-white">
      <CompanyHeader
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder="Pesquisar produto"
      />

      <section className="max-w-6xl mx-auto px-6 py-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5 mb-8">
          <div>
            <h1 className="text-3xl font-black">Produtos e Serviços</h1>
            <p className="text-gray-400 mt-2">
              Gerencie os anúncios da sua empresa.
            </p>
          </div>

          <Link
            to="/empresa/produtos/novo"
            className="inline-flex items-center justify-center gap-2 bg-[#C39F20] text-black font-bold px-5 py-3 rounded-xl"
          >
            <Plus size={18} />
            Novo Produto
          </Link>
        </div>

        <input type="search" aria-label="Pesquisar produtos" placeholder="Pesquisar produto" value={searchTerm} onChange={event => setSearchTerm(event.target.value)} className="mb-6 w-full rounded-xl border border-[#C39F20]/50 bg-black p-3 text-white md:hidden" />
        {productsError && (
          <div className="mb-6 rounded-lg border border-red-500/40 bg-red-500/10 text-red-400 px-4 py-3 text-sm">
            {productsError}
          </div>
        )}

        {filteredProducts.length === 0 ? (
          <div className="border border-white/10 rounded-2xl p-10 text-center">
            <h2 className="text-xl font-bold mb-3">
              {products.length ? "Nenhum resultado encontrado" : "Nenhum produto cadastrado"}
            </h2>

            <p className="text-gray-400 mb-6">
              {products.length ? "Ajuste a pesquisa para encontrar seus produtos." : "Cadastre seu primeiro serviço ou produto."}
            </p>

            <Link
              to="/empresa/produtos/novo"
              className="inline-flex items-center gap-2 bg-[#C39F20] text-black font-bold px-5 py-3 rounded-xl"
            >
              <Plus size={18} />
              Cadastrar agora
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredProducts.map((product) =>(
              <ProductListItem
                key={product.id}
                product={product}
                onToggleStatus={changeProductStatus}
                onDelete={removeProduct}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

function ProductListItem({ product, onToggleStatus, onDelete }) {
  const [confirming, setConfirming] = useState(false);
  const [actionError, setActionError] = useState("");
  const [busy, setBusy] = useState(false);
  const imageUrl = getMediaUrl(product.media?.images?.[0]);
  const runAction = async action => {
    setBusy(true); setActionError("");
    try { await action(); } catch { setActionError("Não foi possível concluir a ação. Tente novamente."); }
    finally { setBusy(false); }
  };

  const handleDelete = async () => { await runAction(() => onDelete(product.id)); setConfirming(false); };

  return (
    <article className="bg-[#0F0F0F] border border-[#C39F20]/40 rounded-xl overflow-hidden flex flex-col sm:flex-row items-center min-h-[132px]">
      <div className="w-full h-40 sm:w-[132px] sm:h-[132px] bg-[#252525] shrink-0">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={product.title}
            className="w-full h-full object-cover"
          />
        ) : null}
      </div>

      <div className="flex-1 min-w-0 w-full px-5 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h3 className="text-lg font-bold truncate">
              {product.title}
            </h3>

            <span
              className={`text-[11px] px-2 py-1 rounded-full ${
                product.isActive
                  ? "bg-green-500/10 text-green-400"
                  : "bg-red-500/10 text-red-400"
              }`}
            >
              {product.isActive ? "Ativo" : "Inativo"}
            </span>
          </div>

          <p className="text-sm text-gray-400 line-clamp-1 mb-3">
            {product.description}
          </p>

          <div className="flex items-center gap-3 flex-wrap">
            {product.categories?.map((categoryValue) => {
              const category = COMPANY_CATEGORIES.find(
                (item) => item.value === categoryValue
              );

              return (
                <span
                  key={categoryValue}
                  className="text-[11px] px-2 py-1 rounded-full border border-[#C39F20]/50 text-[#C39F20]"
                >
                  {category?.label || categoryValue}
                </span>
              );
            })}

            <span className="font-bold text-[#C39F20] text-sm">
              {product.pricing?.showPrice
                ? `R$ ${product.pricing.value} ${product.pricing.label}`
                : product.pricing?.label}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link
            to={`/empresa/produtos/${product.id}/editar`}
            className="h-9 px-4 border border-[#C39F20]/30 rounded-lg text-sm flex items-center justify-center gap-2 hover:bg-[#C39F20] hover:text-black transition"
          >
            <PencilSimple size={15} />
            Editar
          </Link>

          <button
            type="button"
            disabled={busy}
            onClick={() => runAction(() => onToggleStatus(product.id, !product.isActive))}
            className={`h-9 px-4 cursor-pointer border rounded-lg text-sm flex items-center justify-center gap-2 transition ${
              product.isActive
                ? "border-yellow-500/40 text-yellow-400 hover:bg-yellow-500 hover:text-black"
                : "border-green-500/40 text-green-400 hover:bg-green-500 hover:text-black"
            }`}
          >
            <Power size={15} />
            {product.isActive ? "Inativar" : "Ativar"}
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={() => setConfirming(true)}
            className="h-9 px-4 cursor-pointer border border-red-500/40 text-red-400 rounded-lg text-sm flex items-center justify-center gap-2 hover:bg-red-500 hover:text-white transition"
          >
            <Trash size={15} />
            Excluir
          </button>
        </div>
        {actionError && <p role="alert" className="text-sm text-red-300">{actionError}</p>}
      </div>
      <ConfirmDialog open={confirming} busy={busy} title="Excluir produto ou serviço?" message="O anúncio será removido do catálogo. Deseja continuar?" onCancel={() => setConfirming(false)} onConfirm={handleDelete} />
    </article>
  );
}