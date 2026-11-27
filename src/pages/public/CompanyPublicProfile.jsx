import CompanySocial from "../../components/client/CompanySocial";
import { sortGallery } from "../../utils/gallery";
import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";

import ClientHeader from "../../components/client/ClientHeader";
import { getActiveCompanyBySlug } from "../../services/companies/companyService";
import { getProductsByCompany } from "../../services/products/productService";
import { COMPANY_CATEGORIES } from "../../utils/constants/companyCategories";
import { getMediaUrl } from "../../utils/mediaUrl";
import { useCart } from "../../hooks/useCart";

const formatPrice = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

const categoryLabel = (value) =>
  COMPANY_CATEGORIES.find((category) => category.value === value)?.label || value;

const normalizeText = (value = "") =>
  value.toLocaleLowerCase("pt-BR").normalize("NFD").replace(/[\u0300-\u036f]/g, "");

export default function CompanyPublicProfile() {
  const { slug } = useParams();
  const { items, addItem } = useCart();
  const [result, setResult] = useState(null);
  const [search, setSearch] = useState("");
  const [imagePage, setImagePage] = useState(0);
  const [imagesPerPage, setImagesPerPage] = useState(() =>
    typeof window !== "undefined" && window.matchMedia("(min-width: 768px)").matches
      ? 3
      : 1
  );

  useEffect(() => {
    let cancelled = false;

    const loadProfile = async () => {
      try {
        const company = await getActiveCompanyBySlug(slug);
        const products = company
          ? await getProductsByCompany(company.id, { activeOnly: true })
          : [];

        if (!cancelled) {
          setResult({ slug, company, products, error: "" });
          setImagePage(0);
        }
      } catch (error) {
        console.error("Erro ao carregar perfil público:", error);
        if (!cancelled) {
          setResult({
            slug,
            company: null,
            products: [],
            error: "Não foi possível carregar o perfil da empresa.",
          });
        }
      }
    };

    loadProfile();
    return () => { cancelled = true; };
  }, [slug]);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)");
    const updatePageSize = () => setImagesPerPage(media.matches ? 3 : 1);
    media.addEventListener("change", updatePageSize);
    return () => media.removeEventListener("change", updatePageSize);
  }, []);

  const company = result?.slug === slug ? result.company : null;
  const loading = result?.slug !== slug;

  const gallery = useMemo(() => sortGallery(company?.gallery), [company]);

  const latestImages = gallery.slice(0, 9);
  const totalImagePages = Math.ceil(latestImages.length / imagesPerPage);
  const currentImagePage = Math.min(imagePage, Math.max(0, totalImagePages - 1));
  const visibleImages = latestImages.slice(
    currentImagePage * imagesPerPage,
    (currentImagePage + 1) * imagesPerPage
  );

  const visibleProducts = useMemo(() => {
    const term = normalizeText(search.trim());
    if (!term) return result?.products || [];
    return (result?.products || []).filter((product) =>
      normalizeText(`${product.title || ""} ${product.description || ""} ${(product.categories || []).map(categoryLabel).join(" ")}`).includes(term)
    );
  }, [result, search]);

  return (
    <main className="min-h-screen bg-black text-white">
      <ClientHeader search={search} onSearchChange={setSearch} searchLabel="Pesquisar produtos e serviços" />

      <div className="mx-auto max-w-[1380px] px-5 pb-24 pt-7 md:px-8">
        {loading ? (
          <p role="status" className="py-20 text-center text-gray-400">Carregando empresa...</p>
        ) : result.error ? (
          <div className="py-20 text-center"><p role="alert" className="text-red-400">{result.error}</p><button type="button" onClick={() => window.location.reload()} className="mt-5 rounded-xl border border-[#D4AF37] px-4 py-2 text-[#D4AF37]">Tentar novamente</button><Link to="/explorar" className="ml-4 text-[#D4AF37] underline">Explorar empresas</Link></div>
        ) : !company ? (
          <div className="py-20 text-center"><p className="text-gray-400">Empresa não encontrada.</p><Link to="/explorar" className="mt-5 inline-block text-[#D4AF37] underline">Explorar empresas</Link></div>
        ) : (
          <>
            <div className="flex h-48 items-center justify-center overflow-hidden rounded-[28px] bg-[#101010] sm:h-64">
              {getMediaUrl(company.coverImageUrl) ? (
                <img
                  src={getMediaUrl(company.coverImageUrl)}
                  alt={`Capa de ${company.companyName}`}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="px-6 text-center text-gray-500">Empresa sem foto de capa</span>
              )}
            </div>

            <section aria-label="Informações da empresa" className="mt-9 flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
              <div className="flex min-w-0 gap-4 sm:gap-5">
                <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#D4AF37]/40 bg-[#162018] sm:h-24 sm:w-24">
                  {getMediaUrl(company.logoUrl) ? (
                    <img src={getMediaUrl(company.logoUrl)} alt={`Logo de ${company.companyName}`} className="h-full w-full object-cover" />
                  ) : (
                    <span className="text-3xl font-bold text-[#D4AF37]">{company.companyName?.charAt(0)?.toUpperCase() || "?"}</span>
                  )}
                </div>
                <div className="min-w-0 pt-1">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                    <h1 className="text-2xl font-semibold sm:text-3xl">{company.companyName}</h1>

                  </div>
                  <p className="mt-1 text-base font-semibold text-[#D4AF37] sm:text-lg">
                    {(company.categories || []).map(categoryLabel).join(" · ") || "Categoria não informada"}
                  </p>
                  {(company.address?.city || company.address?.state) && <p className="mt-2 text-sm text-gray-400">{[company.address.city, company.address.state].filter(Boolean).join(" · ")}</p>}
                  {company.description && (
                    <p className="mt-5 max-w-4xl whitespace-pre-line text-base leading-relaxed text-gray-200 sm:text-lg">
                      {company.description}
                    </p>
                  )}
                </div>
              </div>
              <a href="#galeria-completa" className="self-start text-xl font-semibold text-white transition hover:text-[#D4AF37] md:mt-4 md:text-2xl">
                Galeria
              </a>
            </section>

            <section aria-labelledby="latest-events-heading" className="mt-14 sm:mt-16">
              <h2 id="latest-events-heading" className="text-2xl font-semibold">
                Últimos <span className="text-[#D4AF37]">eventos</span>
              </h2>
              {latestImages.length > 0 ? (
                <div className="mt-8 flex items-center gap-2 sm:gap-4">
                  <button
                    type="button"
                    aria-label="Imagens anteriores"
                    disabled={currentImagePage === 0}
                    onClick={() => setImagePage(currentImagePage - 1)}
                    className="shrink-0 text-4xl text-[#D4AF37] transition hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    ‹
                  </button>
                  <div className="grid min-w-0 flex-1 grid-cols-1 gap-4 md:grid-cols-3 md:gap-6">
                    {visibleImages.map((image, index) => (
                      <div key={image.publicId || `${currentImagePage}-${index}`} className="aspect-square overflow-hidden rounded-[22px] bg-[#202020]">
                        <img src={getMediaUrl(image)} alt={`Evento de ${company.companyName}`} className="h-full w-full object-cover" loading="lazy" />
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    aria-label="Próximas imagens"
                    disabled={currentImagePage >= totalImagePages - 1}
                    onClick={() => setImagePage(currentImagePage + 1)}
                    className="shrink-0 text-4xl text-[#D4AF37] transition hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    ›
                  </button>
                </div>
              ) : (
                <p className="mt-8 text-gray-400">Esta empresa ainda não publicou imagens de eventos.</p>
              )}
              {totalImagePages > 1 && (
                <p className="sr-only" aria-live="polite">Página {currentImagePage + 1} de {totalImagePages}</p>
              )}
            </section>

            <CompanySocial key={company.id} companyId={company.id} />
            <section aria-labelledby="products-heading" className="mt-14 sm:mt-16">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 id="products-heading" className="text-2xl font-semibold">
                  Produtos/<span className="text-[#D4AF37]">serviços</span>
                </h2>
                <Link to="/carrinho" className="rounded-xl border border-[#C39F20] px-4 py-2 text-sm font-semibold text-[#C39F20] hover:bg-[#C39F20]/10">Revisar carrinho</Link>
              </div>
              {visibleProducts.length > 0 ? (
                <div className="mt-9 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                  {visibleProducts.map((product) => (
                    <article key={product.id} className="flex min-w-0 items-center gap-4">
                      <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-[28px] bg-[#202020] sm:h-28 sm:w-28">
                        {getMediaUrl(product.media?.images?.[0]) ? (
                          <img src={getMediaUrl(product.media.images[0])} alt={product.title} className="h-full w-full object-cover" loading="lazy" />
                        ) : (
                          <span className="text-3xl text-[#D4AF37]" aria-hidden="true">✦</span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <h3 className="truncate text-base font-semibold text-white sm:text-lg">{product.title}</h3>
                        <p className="mt-1 line-clamp-2 text-sm text-gray-300">
                          {(product.categories || []).map(categoryLabel).join(" · ") || product.description}
                        </p>
                        {product.pricing?.showPrice && Number.isFinite(Number(product.pricing.value)) && (
                          <p className="mt-2 text-sm font-semibold text-[#D4AF37]">
                            {formatPrice.format(Number(product.pricing.value))} {product.pricing.label}
                          </p>
                        )}
                        <button type="button" onClick={() => addItem(company.id, product.id)}
                          className="mt-3 rounded-lg bg-[#C39F20] px-3 py-2 text-sm font-bold text-black hover:bg-[#D4AF37]"
                          aria-label={`Adicionar ${product.title} ao carrinho`}>
                          Adicionar ao carrinho
                        </button>
                        {items.some((item) => item.companyId === company.id && item.productId === product.id) && (
                          <p className="mt-1 text-xs text-[#D4AF37]">No carrinho: {items.find((item) => item.companyId === company.id && item.productId === product.id)?.quantity}</p>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <p className="mt-8 text-gray-400">
                  {search ? "Nenhum produto ou serviço encontrado." : "Esta empresa ainda não publicou produtos ou serviços."}
                </p>
              )}
            </section>

            <section id="galeria-completa" aria-labelledby="gallery-heading" className="mt-20 scroll-mt-8">
              <h2 id="gallery-heading" className="text-2xl font-semibold">Galeria</h2>
              {gallery.length > 0 ? (
                <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                  {gallery.map((image, index) => (
                    <a key={image.publicId || index} href={getMediaUrl(image)} target="_blank" rel="noreferrer" aria-label={`Abrir imagem ${index + 1} da galeria`} className="aspect-square overflow-hidden rounded-xl bg-[#202020]">
                      <img src={getMediaUrl(image)} alt={`Imagem ${index + 1} da galeria de ${company.companyName}`} className="h-full w-full object-cover transition hover:scale-105" loading="lazy" />
                    </a>
                  ))}
                </div>
              ) : (
                <p className="mt-8 text-gray-400">Esta empresa ainda não publicou imagens.</p>
              )}
            </section>
          </>
        )}
      </div>
    </main>
  );
}
