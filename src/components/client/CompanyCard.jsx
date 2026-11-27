import { Link } from "react-router-dom";
import { getMediaUrl } from "../../utils/mediaUrl";
import { COMPANY_CATEGORIES } from "../../utils/constants/companyCategories";

export default function CompanyCard({ company }) {
  const { companyName, logoUrl, categories = [], ratingAverage = 0, totalReviews = 0 } = company;
  const slug = typeof company.slug === "string" ? company.slug.trim() : "";
  const category = COMPANY_CATEGORIES.find(({ value }) => categories.includes(value))?.label || categories[0] || "Categoria não informada";
  const logoSrc = getMediaUrl(logoUrl);
  const content = (
    <>
      <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-[30px] bg-[#202020]">
        {logoSrc ? <img src={logoSrc} alt="" loading="lazy" className="h-full w-full object-cover" /> : <span className="text-3xl font-bold text-[#C39F20]" aria-hidden="true">{companyName?.charAt(0)?.toUpperCase() || "?"}</span>}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
          <h3 className="truncate text-base font-semibold text-white">{companyName}</h3>
          {Number(totalReviews) > 0 && <span className="whitespace-nowrap text-sm text-[#C39F20]" aria-label={`Avaliação ${Number(ratingAverage).toFixed(1)} de 5`}>★ {Number(ratingAverage).toFixed(1).replace(".", ",")}</span>}
        </div>
        <p className="mt-1 truncate text-sm text-gray-300">{category}</p>
        {!slug && <p className="mt-1 text-xs text-amber-300">Perfil indisponível: empresa sem slug cadastrado</p>}
      </div>
    </>
  );

  return slug ? (
    <Link to={`/empresas/${encodeURIComponent(slug)}`} aria-label={`Ver perfil de ${companyName}`} className="flex min-w-0 items-center gap-4 rounded-xl p-2 transition hover:bg-[#151515] focus-visible:outline-2 focus-visible:outline-[#C39F20]">
      {content}
    </Link>
  ) : (
    <article className="flex min-w-0 items-center gap-4 rounded-xl p-2">{content}</article>
  );
}
