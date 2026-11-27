import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import ClientHeader from "../../components/client/ClientHeader";
import { auth } from "../../firebase/auth";
import { useAuth } from "../../hooks/useAuth";
import { useCart } from "../../hooks/useCart";
import { resolveCart, resolveCartGroup } from "../../services/cart/cartService";
import { buildWhatsappMessage, buildWhatsappUrl, normalizeWhatsapp } from "../../utils/cart";
import { CART_AUTH_SEARCH, getCheckoutClientUid } from "../../utils/cartCheckout";

export default function CartPage() {
  const { items, updateQuantity, removeItem } = useCart();
  const session = useAuth();
  const clientUid = getCheckoutClientUid(session);
  const activeCheckout = useRef(null);
  const [resolved, setResolved] = useState({ key: "", groups: [] });
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [opening, setOpening] = useState("");
  const [authPrompt, setAuthPrompt] = useState("");
  const [refreshToken, setRefreshToken] = useState(0);
  const cartKey = `${refreshToken}:${JSON.stringify(items)}`;
  const loading = items.length > 0 && resolved.key !== cartKey;
  const groups = resolved.groups;

  useLayoutEffect(() => {
    activeCheckout.current = { clientUid, cartKey };
    return () => { activeCheckout.current = null; };
  }, [clientUid, cartKey]);

  useEffect(() => {
    let cancelled = false;
    if (!items.length) return;
    resolveCart(items).then((result) => {
      if (!cancelled) {
        setResolved({ key: cartKey, groups: result });
        setError("");
      }
    }).catch(() => {
      if (!cancelled) {
        setResolved({ key: cartKey, groups: [] });
        setError("Não foi possível conferir os itens publicados. Tente novamente.");
      }
    });
    return () => { cancelled = true; };
  }, [items, cartKey]);

  const handleOpenWhatsapp = async (group) => {
    if (session.loadingAuth || opening) return;
    if (!clientUid || auth.currentUser?.uid !== clientUid) {
      setAuthPrompt(group.companyId);
      return;
    }

    setError("");
    setNotice("");
    setAuthPrompt("");
    setOpening(group.companyId);
    const checkout = activeCheckout.current;
    try {
      const latest = await resolveCartGroup(group.lines.map(({ companyId, productId, quantity }) => ({ companyId, productId, quantity })));
      if (activeCheckout.current !== checkout || auth.currentUser?.uid !== clientUid) return;
      if (!latest.company || latest.unavailable.length) {
        setNotice("A seleção mudou desde a última revisão. Confira os itens indisponíveis antes de continuar.");
        setRefreshToken((current) => current + 1);
        return;
      }
      const changed = latest.available.some(line => {
        const previous = group.available.find(item => item.productId === line.productId);
        return previous?.product.title !== line.product.title || JSON.stringify(previous?.product.pricing) !== JSON.stringify(line.product.pricing);
      });
      if (changed) {
        setNotice("Os preços ou detalhes dos itens foram atualizados. Revise os valores atuais e abra o WhatsApp novamente.");
        setRefreshToken(current => current + 1);
        return;
      }
      const url = buildWhatsappUrl(latest.company, latest.available, window.location.origin);
      if (!url) {
        setError("Esta empresa ainda não possui um WhatsApp comercial válido para receber pedidos.");
        return;
      }
      window.location.assign(url);
    } catch {
      setError("Não foi possível conferir os itens agora. Tente novamente.");
    } finally {
      setOpening("");
    }
  };

  const count = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <main className="min-h-screen bg-black text-white">
      <ClientHeader />
      <div className="mx-auto max-w-[1100px] px-5 py-10 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#C39F20]">Sua seleção</p>
            <h1 className="mt-2 text-3xl font-bold sm:text-4xl">Carrinho</h1>
            <p className="mt-3 text-gray-400">{count} {count === 1 ? "item selecionado" : "itens selecionados"}</p>
          </div>
          <Link to="/explorar" className="rounded-xl border border-[#C39F20] px-5 py-3 text-sm font-semibold text-[#C39F20] hover:bg-[#C39F20]/10">Continuar explorando</Link>
        </div>

        {(error || notice) && <p role="alert" className="mt-8 rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-red-300">{error || notice}</p>}
        {error && <button type="button" className="mt-3 text-[#D4AF37] underline" onClick={() => { setError(""); setRefreshToken(current => current + 1); }}>Tentar novamente</button>}
        {!items.length ? (
          <div className="mt-10 rounded-2xl border border-white/10 bg-[#111111] p-10 text-center">
            <p className="text-lg">Seu carrinho está vazio.</p>
            <p className="mt-2 text-gray-400">Explore as empresas e escolha produtos ou serviços para solicitar orçamento.</p>
          </div>
        ) : loading ? (
          <p className="mt-10 text-gray-400">Conferindo os itens publicados...</p>
        ) : (
          <div className="mt-10 space-y-8">
            {groups.map((group) => {
              const ready = group.company?.slug && !group.unavailable.length && normalizeWhatsapp(group.company.contactWhatsapp);
              const message = ready ? buildWhatsappMessage(group.company, group.available, window.location.origin) : "";
              return (
                <section key={group.companyId} className="overflow-hidden rounded-2xl border border-[#C39F20]/30 bg-[#111111]">
                  <div className="border-b border-white/10 px-5 py-5 sm:px-7">
                    <h2 className="text-xl font-semibold text-[#D4AF37]">{group.company?.companyName || "Empresa indisponível"}</h2>
                    {group.company?.slug && <Link to={`/empresas/${encodeURIComponent(group.company.slug)}`} className="mt-1 inline-block text-sm text-gray-300 underline hover:text-white">Ver perfil</Link>}
                  </div>
                  <ul className="divide-y divide-white/10">
                    {group.lines.map((line) => (
                      <li key={line.productId} className="flex flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-7">
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold">{line.product?.title || "Item indisponível"}</p>
                          {line.product && <p className="mt-1 text-sm text-[#D4AF37]">{line.product.pricing?.showPrice && Number.isFinite(line.product.pricing.value) ? new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(line.product.pricing.value) + " " + (line.product.pricing.label || "") : "Preço sob consulta"}</p>}
                          {!line.product && <p className="mt-1 text-sm text-amber-300">Este item foi removido ou deixou de ser publicado.</p>}
                        </div>
                        <div className="flex items-center gap-3">
                          <label className="text-sm text-gray-300">Qtd.
                            <input type="number" min="1" max="99" value={line.quantity}
                              onChange={(event) => { setNotice(""); updateQuantity(line.companyId, line.productId, event.target.value); }}
                              className="ml-2 w-16 rounded-lg border border-[#C39F20]/50 bg-black p-2 text-center text-white" />
                          </label>
                          <button type="button" onClick={() => { setNotice(""); removeItem(line.companyId, line.productId); }} className="text-sm text-red-300 underline hover:text-red-200">Remover</button>
                        </div>
                      </li>
                    ))}
                  </ul>
                  <div className="px-5 py-6 sm:px-7">
                    {group.company && !normalizeWhatsapp(group.company.contactWhatsapp) && <p className="mb-4 text-sm text-amber-300">WhatsApp comercial indisponível para esta empresa.</p>}
                    {group.unavailable.length > 0 && <p className="mb-4 text-sm text-amber-300">Remova os itens indisponíveis antes de solicitar orçamento.</p>}
                    {message && <>
                      <label htmlFor={`message-${group.companyId}`} className="block text-sm font-semibold text-gray-300">Mensagem preparada para esta empresa</label>
                      <textarea id={`message-${group.companyId}`} readOnly value={message} rows={Math.min(12, group.available.length + 5)}
                        className="mt-3 w-full resize-y rounded-xl border border-white/15 bg-black p-4 text-sm leading-relaxed text-gray-200" />
                    </>}
                    <button type="button" disabled={!ready || session.loadingAuth || Boolean(opening)} onClick={() => handleOpenWhatsapp(group)}
                      className="mt-5 rounded-xl bg-[#C39F20] px-6 py-3 font-bold text-black disabled:cursor-not-allowed disabled:opacity-40">
                      {opening === group.companyId ? "Conferindo..." : session.loadingAuth ? "Verificando sessão..." : clientUid ? "Abrir WhatsApp desta empresa" : "Solicitar orçamento"}
                    </button>
                    {authPrompt === group.companyId && !clientUid && (
                      <div className="mt-4 rounded-xl border border-[#C39F20]/40 p-4">
                        <p role="status" className="text-sm text-gray-200">
                          {session.authUser
                            ? "Para solicitar seu orçamento, saia da conta atual e entre como cliente."
                            : "Para solicitar seu orçamento, entre na sua conta de cliente ou faça seu cadastro."}
                        </p>
                        {!session.authUser && (
                          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-3 text-sm font-semibold text-[#D4AF37]">
                            <Link to={`/login${CART_AUTH_SEARCH}`} className="underline">Entrar</Link>
                            <Link to={`/cadastro/cliente${CART_AUTH_SEARCH}`} className="underline">Cadastrar-se como cliente</Link>
                          </div>
                        )}
                      </div>
                    )}
                    <p className="mt-3 text-xs text-gray-400">O WhatsApp abre com o texto preenchido. Você revisa e envia a mensagem manualmente.</p>
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
