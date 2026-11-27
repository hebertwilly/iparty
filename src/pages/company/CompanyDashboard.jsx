import { useEffect, useState } from "react";
import { getReviewSummary } from "../../services/social/socialService";
import { getMediaUrl } from "../../utils/mediaUrl";
import { Link } from "react-router-dom";
import {
  ClipboardText,
  PencilSimple,
  Star,
  Images,
  Storefront,
  WhatsappLogo,
} from "@phosphor-icons/react";

import { useAuth } from "../../hooks/useAuth";
import { useCompany } from "../../hooks/useCompany";
import { useProducts } from "../../hooks/useProducts";
import CompanyHeader from "../../components/layout/CompanyHeader";

export default function CompanyDashboard() {
  const { authUser, userData } = useAuth();

  const { company, loadingCompany } = useCompany(authUser?.uid);
  const { products, loadingProducts } = useProducts(authUser?.uid);

  const [reviews,setReviews]=useState(null);
  useEffect(()=>{let active=true;if(authUser?.uid)getReviewSummary(authUser.uid).then(data=>{if(active)setReviews(data);}).catch(()=>{if(active)setReviews(null);});return()=>{active=false;};},[authUser?.uid]);
  const isLoading = loadingCompany || loadingProducts;

  return (
    <main className="min-h-screen bg-[#000000] text-white">
      <CompanyHeader showSearch={false} />

      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-7 py-6 sm:py-8">
        <div className="mb-8">
          <p className="text-gray-400 text-sm">Painel da empresa</p>

          <h1 className="text-2xl sm:text-3xl font-black mt-1">
            Olá, {company?.companyName || userData?.displayName || "empresa"}
          </h1>

          <p className="text-gray-400 mt-2 max-w-2xl">
            Gerencie seu perfil, produtos, galeria e informações exibidas para os clientes.
          </p>
        </div>

        {isLoading ? (
          <div className="card-dark border border-white/10 rounded-2xl p-6">
            Carregando informações da empresa...
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
              <DashboardCard
                icon={<ClipboardText size={28} />}
                title="Produtos"
                value={products?.length || 0}
                description="Produtos e serviços cadastrados."
              />

              <DashboardCard
                icon={<Images size={28} />}
                title="Galeria"
                value={company?.gallery?.length || 0}
                description="Fotos publicadas na galeria."
              />

              <DashboardCard
                icon={<Star size={28} />}
                title="Avaliação média"
                value={reviews?.average?.toFixed(1) || "—"}
                description={reviews ? `${reviews.total} avaliações recebidas.` : "Avaliações indisponíveis."}
              />

              <DashboardCard
                icon={<Storefront size={28} />}
                title="Categorias"
                value={company?.categories?.length || 0}
                description="Categorias vinculadas ao perfil."
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 mb-8">
              <DashboardCard
                icon={<WhatsappLogo size={28} />}
                title="Cliques no WhatsApp"
                value={company?.metrics?.whatsappClicks || 0}
                description="Cliques para orçamento na página pública."
              />

              <DashboardCard
                icon={<Storefront size={28} />}
                title="Visualizações do perfil"
                value={company?.metrics?.profileViews || 0}
                description="Visitas recebidas no perfil público."
              />

              <DashboardCard
                icon={<ClipboardText size={28} />}
                title="Solicitações"
                value={company?.metrics?.quoteRequests || 0}
                description="Solicitações de orçamento registradas."
              />
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
              <section className="card-dark border border-[#C39F20]/40 rounded-2xl p-4 sm:p-6 min-w-0">
                <h2 className="text-xl font-bold mb-4">Ações rápidas</h2>

                <div className="flex flex-col gap-3">
                  <QuickAction
                    to="/empresa/perfil"
                    icon={<PencilSimple size={22} />}
                    label="Editar perfil da empresa"
                  />

                  <QuickAction
                    to="/empresa/produtos"
                    icon={<ClipboardText size={22} />}
                    label="Gerenciar serviços/produtos"
                  />

                  <QuickAction
                    to="/empresa/galeria"
                    icon={<Images size={22} />}
                    label="Galeria"
                  />
                </div>
              </section>

              <section className="card-dark border border-[#C39F20]/40 rounded-2xl p-4 sm:p-6 min-w-0">
                <h2 className="text-xl font-bold mb-4">Status do perfil</h2>

                <ProfileStatus company={company} products={products} />
              </section>
            </div>
          </>
        )}
      </section>
    </main>
  );
}

function DashboardCard({ icon, title, value, description }) {
  return (
    <div className="card-dark border border-[#C39F20]/40 rounded-2xl p-4 sm:p-6 min-w-0">
      <div className="text-[#C39F20] mb-4">{icon}</div>

      <p className="text-gray-400 text-sm">{title}</p>

      <h3 className="text-2xl font-black mt-1 break-words">{value}</h3>

      <p className="text-gray-500 text-sm mt-3">{description}</p>
    </div>
  );
}

function QuickAction({ to, icon, label }) {
  return (
    <Link
      to={to}
      className="flex items-center justify-between gap-4 rounded-xl border border-[#C39F20]/30 px-4 sm:px-5 py-4 hover:bg-[#C39F20] hover:text-black transition"
    >
      <span className="flex items-center gap-3 min-w-0">
        <span className="shrink-0">{icon}</span>
        <span className="truncate">{label}</span>
      </span>

      <span className="shrink-0">→</span>
    </Link>
  );
}

function ProfileStatus({ company, products }) {
  const checks = [
    {
      label: "Dados básicos preenchidos",
      completed: !!company?.companyName && !!company?.categories?.length,
    },
    {
      label: "Logo da empresa cadastrada",
      completed: !!getMediaUrl(company?.logoUrl),
    },
    {
      label: "Capa da empresa cadastrada",
      completed: !!getMediaUrl(company?.coverImageUrl),
    },
    {
      label: "Endereço cadastrado",
      completed:
        !!company?.address?.city &&
        !!company?.address?.state &&
        !!company?.address?.street,
    },
    {
      label: "Contato cadastrado",
      completed: !!company?.phone && !!company?.whatsapp,
    },
    {
      label: "Primeiro produto cadastrado",
      completed: products?.length > 0,
    },
    {
      label: "Primeira foto na galeria",
      completed: company?.gallery?.length > 0,
    },
  ];

  const completedItems = checks.filter((item) => item.completed).length;

  return (
    <div>
      <p className="text-gray-400 mb-4">
        {completedItems} de {checks.length} etapas concluídas.
      </p>

      <div className="space-y-3">
        {checks.map((item) => (
          <div
            key={item.label}
            className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-sm"
          >
            <span className="text-gray-300">{item.label}</span>

            <span
              className={item.completed ? "text-green-400" : "text-yellow-400"}
            >
              {item.completed ? "Concluído" : "Pendente"}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}