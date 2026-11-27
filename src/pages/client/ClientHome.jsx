import { getReviewSummary } from "../../services/social/socialService";

import { useEffect, useMemo, useState } from "react";
import { CaretLeft, CaretRight } from "@phosphor-icons/react";

import ClientHeader from "../../components/client/ClientHeader";
import FeaturedCompanies from "../../components/client/FeaturedCompanies";
import CategoryFilter from "../../components/client/CategoryFilter";
import LocationSelector from "../../components/client/LocationSelector";
import CompanyCard from "../../components/client/CompanyCard";

import { COMPANY_CATEGORIES } from "../../utils/constants/companyCategories";
import { getActiveCompanies } from "../../services/companies/companyService";
import { useLocation } from "../../hooks/useLocation";

const nameCollator = new Intl.Collator("pt-BR", {
  sensitivity: "base",
  numeric: true,
});

const compareNames = (a, b) =>
  nameCollator.compare(a.companyName || "", b.companyName || "");

const reviewCount = (company) => Math.max(0, Number(company.totalReviews) || 0);

const reviewGroup = (company) => {
  if (company.totalReviews === null) return 3;
  const count = reviewCount(company);
  return count >= 5 ? 0 : count > 0 ? 1 : 2;
};

const COMPANIES_PER_PAGE = 12;

export default function ClientHome() {
  const {
    location,
    loadingLocation,
    locationError,
    selectLocation,
    detectLocation,
  } = useLocation();

  // Estados das empresas
  const [companies, setCompanies] = useState([]);
  const [loadingCompanies, setLoadingCompanies] = useState(false);
  const [companiesError, setCompaniesError] = useState("");
  const [reviewAttempt, setReviewAttempt] = useState(0);

  // Estados dos filtros
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("todos");
  const [sortBy, setSortBy] = useState("name-asc");
  const [page, setPage] = useState(1);

  // Busca empresas conforme localização e categoria
  useEffect(() => {
    if (!location?.state) {
      return;
    }

    let cancelled = false;

    const loadCompanies = async () => {
      setLoadingCompanies(true);
      setCompaniesError("");

      try {
        const result = await getActiveCompanies({
          city: location.city || undefined,
          state: location.state,
          category:
            selectedCategory === "todos"
              ? undefined
              : selectedCategory,
        });

        const summaries = await Promise.allSettled(result.map(company => getReviewSummary(company.id)));
        const withReviews = result.map((company, index) => {
          const summary = summaries[index].value;
          return { ...company, ratingAverage: summary?.average ?? null, totalReviews: summary?.total ?? null };
        });
        if (!cancelled) {
          setCompanies(withReviews);
        }
      } catch (error) {
        console.error("Erro ao buscar empresas:", error);

        if (!cancelled) {
          setCompaniesError(
            "Não foi possível carregar as empresas."
          );
          setCompanies([]);
        }
      } finally {
        if (!cancelled) {
          setLoadingCompanies(false);
        }
      }
    };

    loadCompanies();

    return () => {
      cancelled = true;
    };
  }, [location?.city, location?.state, selectedCategory, reviewAttempt]);

  // Filtra as empresas pelo nome pesquisado
  const filteredCompanies = useMemo(() => {
    const normalizedSearch = search
      .trim()
      .toLocaleLowerCase("pt-BR")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

    if (!normalizedSearch) {
      return companies;
    }

    return companies.filter((company) => {
      const normalizedName = (company.companyName || "")
        .toLocaleLowerCase("pt-BR")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");

      return normalizedName.includes(normalizedSearch);
    });
  }, [companies, search]);

  const hasReviews = companies.some((company) => reviewCount(company) > 0);
  const hasReviewErrors = filteredCompanies.some(company => company.totalReviews === null);
  const activeSortBy = sortBy === "rating" && !hasReviews ? "name-asc" : sortBy;

  const sortedCompanies = useMemo(() => {
    return [...filteredCompanies].sort((a, b) => {
      if (activeSortBy === "name-desc") return compareNames(b, a);
      if (activeSortBy === "rating") {
        const groupDifference = reviewGroup(a) - reviewGroup(b);
        if (groupDifference) return groupDifference;
        if (reviewCount(a) > 0) {
          const ratingDifference =
            (Number(b.ratingAverage) || 0) - (Number(a.ratingAverage) || 0);
          if (ratingDifference) return ratingDifference;
        }
        return reviewCount(b) - reviewCount(a) || compareNames(a, b);
      }
      return compareNames(a, b);
    });
  }, [filteredCompanies, activeSortBy]);

  const totalPages = Math.ceil(sortedCompanies.length / COMPANIES_PER_PAGE);
  const currentPage = Math.min(page, Math.max(1, totalPages));
  const paginatedCompanies = useMemo(() => {
    const start = (currentPage - 1) * COMPANIES_PER_PAGE;
    return sortedCompanies.slice(start, start + COMPANIES_PER_PAGE);
  }, [sortedCompanies, currentPage]);

  const handleSearchChange = (value) => {
    setSearch(value);
    setPage(1);
  };

  // Atualiza a categoria selecionada
  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
    setPage(1);
  };

  const handleSortChange = (event) => {
    setSortBy(event.target.value);
    setPage(1);
  };

  const handleSelectLocation = (newLocation) => {
    selectLocation(newLocation);
    setPage(1);
  };

  const handleDetectLocation = async () => {
    const detected = await detectLocation();
    if (detected) setPage(1);
    return detected;
  };

  return (
    <main className="min-h-screen bg-black text-white">
      {/* Header */}
      <ClientHeader
        search={search}
        onSearchChange={handleSearchChange}
      />

      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        {/* Seletor de localização */}
        <section className="py-6">
          <LocationSelector
            location={location}
            loadingLocation={loadingLocation}
            locationError={locationError}
            selectLocation={handleSelectLocation}
            detectLocation={handleDetectLocation}
          />
        </section>

        {/* Carrossel de empresas em destaque */}
        <section className="mb-10">
          <FeaturedCompanies companies={location?.state && !loadingCompanies && !companiesError ? companies : []} />
        </section>

        {/* Filtro de categorias */}
        <section className="mb-10">
          <h2 className="mb-6 text-2xl font-semibold">
            Navegue pelas{" "}
            <span className="text-[#D4AF37]">
              categorias
            </span>
          </h2>

          <CategoryFilter
            categories={COMPANY_CATEGORIES}
            selectedCategory={selectedCategory}
            onCategoryChange={handleCategoryChange}
          />
        </section>

        {/* Listagem de empresas */}
        <section className="pb-16">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-2xl font-semibold">
              Empresas
            </h2>

            <div className="flex flex-wrap items-center gap-4">
              <span className="text-sm text-[#C39F20]">
                {filteredCompanies.length} empresas
              </span>
              <label htmlFor="company-sort" className="text-sm text-gray-300">
                Ordenar por
              </label>
              <select
                id="company-sort"
                value={activeSortBy}
                onChange={handleSortChange}
                className="rounded-full border border-transparent bg-[#202020] px-3 py-2 text-sm text-[#C39F20] focus:border-[#C39F20] focus:outline-none focus:ring-1 focus:ring-[#C39F20]"
              >
                <option value="name-asc">Nome: A–Z</option>
                <option value="name-desc">Nome: Z–A</option>
                <option value="rating" disabled={!hasReviews}>
                  Melhor avaliadas
                </option>
              </select>
            </div>
          </div>

          {/* Localização não selecionada */}
          {!location?.state && (
            <div className="rounded-xl border border-white/10 bg-[#111111] p-6 text-gray-400">
              Selecione uma cidade ou estado para
              encontrar empresas.
            </div>
          )}

          {/* Carregamento */}
          {location?.state && loadingCompanies && (
            <p className="text-gray-400">
              Carregando empresas...
            </p>
          )}

          {/* Erro na consulta */}
          {location?.state &&
            !loadingCompanies &&
            companiesError && (
              <p role="alert" className="text-red-400">
                {companiesError}
              </p>
            )}

          {location?.state && !loadingCompanies && !companiesError && hasReviewErrors && (
            <div className="mb-4 flex flex-wrap gap-2 text-amber-300">
              <p role="alert">Não foi possível carregar todas as médias de avaliação.</p>
              <button type="button" onClick={() => setReviewAttempt(value => value + 1)} className="underline">
                Recarregar médias
              </button>
            </div>
          )}

          {/* Nenhuma empresa encontrada */}
          {location?.state &&
            !loadingCompanies &&
            !companiesError &&
            filteredCompanies.length === 0 && (
              <p className="text-gray-400">
                Nenhuma empresa encontrada para os
                filtros selecionados.
              </p>
            )}

          {/* Cards das empresas */}
          {location?.state &&
            !loadingCompanies &&
            !companiesError &&
            filteredCompanies.length > 0 && (
              <div className="grid grid-cols-1 gap-x-8 gap-y-6 md:grid-cols-2 lg:grid-cols-3">
                {paginatedCompanies.map((company) => (
                  <CompanyCard
                    key={company.id}
                    company={company}
                  />
                ))}
              </div>
            )}

          {location?.state &&
            !loadingCompanies &&
            !companiesError &&
            totalPages > 0 && (
              <nav aria-label="Paginação de empresas" className="mt-8 flex items-center justify-center gap-5">
                <button
                  type="button"
                  aria-label="Página anterior"
                  disabled={currentPage === 1}
                  onClick={() => setPage(currentPage - 1)}
                  className="text-[#C39F20] transition hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <CaretLeft size={28} weight="bold" />
                </button>
                <span aria-live="polite" className="text-sm text-gray-300">
                  Página {currentPage} de {totalPages}
                </span>
                <button
                  type="button"
                  aria-label="Próxima página"
                  disabled={currentPage === totalPages}
                  onClick={() => setPage(currentPage + 1)}
                  className="text-[#C39F20] transition hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <CaretRight size={28} weight="bold" />
                </button>
              </nav>
            )}
        </section>
      </div>
    </main>
  );
}
