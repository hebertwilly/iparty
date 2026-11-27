
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getMediaUrl } from "../../utils/mediaUrl";

const SLIDE_INTERVAL = 5000;

export default function FeaturedCompanies({ companies = [] }) {
  const featuredCompanies = useMemo(() => {
    const eligible = companies.filter(
      (company) => getMediaUrl(company.coverImageUrl)
    );

    return [...eligible].sort((a, b) => {
      const reviewsA = a.totalReviews || 0;
      const reviewsB = b.totalReviews || 0;

      const qualifiedA = reviewsA >= 5;
      const qualifiedB = reviewsB >= 5;

      if (qualifiedA !== qualifiedB) {
        return qualifiedA ? -1 : 1;
      }

      if (qualifiedA && qualifiedB) {
        return (b.ratingAverage || 0) -
          (a.ratingAverage || 0);
      }

      return 0;
    }).slice(0, 5);
  }, [companies]);

  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (featuredCompanies.length <= 1) return;

    const interval = setInterval(() => {
      setActiveIndex((current) =>
        (current + 1) % featuredCompanies.length
      );
    }, SLIDE_INTERVAL);

    return () => clearInterval(interval);
  }, [featuredCompanies.length]);

  const visibleIndex = featuredCompanies.length ? activeIndex % featuredCompanies.length : 0;
  const activeCompany = featuredCompanies[visibleIndex];
  const activeSlug = typeof activeCompany?.slug === "string" ? activeCompany.slug.trim() : "";
  const Slide = activeSlug ? Link : "div";

  return (
    <section
      aria-label="Empresas em destaque"
      className="w-full"
    >
      <div className="relative h-56 overflow-hidden rounded-[28px] bg-[#101010] sm:h-64 lg:h-64">
        {activeCompany ? (
          <Slide
            {...(activeSlug ? { to: `/empresas/${encodeURIComponent(activeSlug)}`, "aria-label": `Ver perfil de ${activeCompany.companyName}` } : {})}
            className="relative block h-full w-full focus-visible:outline-2 focus-visible:outline-[#C39F20]"
          >
            <img
              src={getMediaUrl(activeCompany.coverImageUrl)}
              alt={`Capa de ${activeCompany.companyName}`}
              className="h-full w-full object-cover"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />

            <div className="absolute bottom-0 left-0 p-6 sm:p-10">
              <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-[#D4AF37]">
                Empresa em destaque
              </p>

              <h2 className="text-2xl font-bold text-white sm:text-3xl">
                {activeCompany.companyName}
              </h2>

              <p className="mt-2 text-sm text-gray-300">
                {activeCompany.categories?.join(" • ")}
              </p>
              {!activeSlug && <p className="mt-2 text-xs text-amber-300">Perfil indisponível: empresa sem slug cadastrado</p>}
            </div>
          </Slide>
        ) : (
          <div className="flex h-full items-center justify-center px-6 text-center text-gray-500">
            Empresas em destaque aparecerão aqui.
          </div>
        )}
      </div>

      {featuredCompanies.length > 1 && (
        <div className="mt-5 flex items-center justify-center gap-3">
          {featuredCompanies.map((company, index) => (
            <button
              key={company.id}
              type="button"
              aria-label={`Exibir ${company.companyName}`}
              aria-current={index === visibleIndex ? "true" : undefined}
              onClick={() => setActiveIndex(index)}
              className={`h-2 rounded-full transition-all ${
                index === visibleIndex
                  ? "w-10 bg-[#D4AF37]"
                  : "w-2 bg-gray-500 hover:bg-gray-300"
              }`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
