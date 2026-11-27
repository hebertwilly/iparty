import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import {
  deleteReview, getFavorite, getOwnReview, getReviewSummary, listReviews, saveReview, setFavorite,
} from "../../services/social/socialService";

function FavoriteButton({ companyId, uid, role }) {
  const navigate = useNavigate();
  const isClient = !!uid && role === "client";
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const current = result?.attempt === attempt ? result : null;

  useEffect(() => {
    if (!isClient) return;
    let active = true;
    getFavorite(uid, companyId).then(
      (value) => { if (active) setResult({ attempt, value }); },
      () => { if (active) setResult({ attempt, failed: true }); },
    );
    return () => { active = false; };
  }, [attempt, companyId, isClient, uid]);

  async function toggle() {
    if (!uid) {
      navigate("/login");
      return;
    }
    if (!isClient) {
      setError("Entre com uma conta de cliente para favoritar.");
      return;
    }
    if (!current || current.failed || busy) return;

    const value = !current.value;
    setBusy(true);
    setError("");
    try {
      await setFavorite(uid, companyId, value);
      setResult({ attempt, value });
    } catch {
      setError("Não foi possível alterar o favorito. Tente novamente.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={toggle}
          disabled={busy || (isClient && (!current || current.failed))}
          aria-pressed={!!current?.value}
          className="rounded-xl border border-[#C39F20] px-4 py-2 text-[#D4AF37] disabled:opacity-60"
        >
          {current?.value ? "Remover dos favoritos" : "Favoritar empresa"}
        </button>
        <Link to="/favoritos" className="text-[#D4AF37] underline">Meus favoritos</Link>
      </div>
      {current?.failed && (
        <div className="mt-2 flex flex-wrap gap-2">
          <p role="alert" className="text-red-300">Não foi possível carregar o estado do favorito.</p>
          <button type="button" onClick={() => setAttempt(value => value + 1)} className="underline">
            Recarregar favorito
          </button>
        </div>
      )}
      {error && <p role="alert" className="mt-2 text-red-300">{error}</p>}
    </>
  );
}

const emptyDraft = { own: false, rating: 5, comment: "" };

function ReviewEditor({ companyId, uid, onChanged }) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const current = result?.attempt === attempt ? result : null;
  const draft = current?.draft;

  useEffect(() => {
    let active = true;
    getOwnReview(uid, companyId).then(
      (review) => {
        if (active) setResult({
          attempt,
          draft: review ? { own: true, rating: review.rating, comment: review.comment } : emptyDraft,
        });
      },
      () => { if (active) setResult({ attempt, failed: true }); },
    );
    return () => { active = false; };
  }, [attempt, companyId, uid]);

  function changeDraft(fields) {
    setResult({ attempt, draft: { ...draft, ...fields } });
  }

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    const comment = draft.comment.trim();
    try {
      await saveReview(uid, companyId, { rating: draft.rating, comment });
      changeDraft({ own: true, comment });
      onChanged();
    } catch {
      setError("Não foi possível salvar sua avaliação. Tente novamente.");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await deleteReview(uid, companyId);
      setResult({ attempt, draft: emptyDraft });
      onChanged();
    } catch {
      setError("Não foi possível remover sua avaliação. Tente novamente.");
    } finally {
      setBusy(false);
    }
  }

  if (!current) return <p role="status" className="mt-4">Carregando sua avaliação...</p>;
  if (current.failed) return (
    <div className="mt-4 flex flex-wrap gap-2">
      <p role="alert" className="text-red-300">Não foi possível carregar sua avaliação.</p>
      <button type="button" onClick={() => setAttempt(value => value + 1)} className="underline">
        Recarregar sua avaliação
      </button>
    </div>
  );

  return (
    <form className="mt-6 space-y-3" onSubmit={submit}>
      <label className="block">
        Sua nota
        <select
          value={draft.rating}
          disabled={busy}
          onChange={event => changeDraft({ rating: Number(event.target.value) })}
          className="ml-2 rounded bg-black p-2"
        >
          {[1, 2, 3, 4, 5].map(note => <option key={note} value={note}>{note}</option>)}
        </select>
      </label>
      <label className="block">
        Comentário opcional
        <textarea
          value={draft.comment}
          disabled={busy}
          maxLength={500}
          onChange={event => changeDraft({ comment: event.target.value })}
          className="mt-2 block w-full rounded border border-white/30 bg-black p-3"
        />
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <button disabled={busy} className="rounded bg-[#C39F20] px-4 py-2 font-bold text-black">
          {draft.own ? "Atualizar avaliação" : "Enviar avaliação"}
        </button>
        {draft.own && (
          <button type="button" disabled={busy} onClick={remove} className="text-red-300">
            Remover avaliação
          </button>
        )}
      </div>
      {error && <p role="alert" className="text-red-300">{error}</p>}
    </form>
  );
}

export default function CompanySocial({ companyId }) {
  const { authUser, role, loadingAuth } = useAuth();
  const uid = authUser?.uid;
  const clientUid = role === "client" ? uid : null;
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState(null);
  const current = result?.attempt === attempt ? result : null;
  const reload = () => setAttempt(value => value + 1);

  useEffect(() => {
    let active = true;
    Promise.allSettled([listReviews(companyId), getReviewSummary(companyId)]).then(([reviews, summary]) => {
      if (active) setResult({ attempt, reviews, summary });
    });
    return () => { active = false; };
  }, [attempt, companyId]);

  const stats = current?.summary.value;
  const reviews = current?.reviews.value ?? [];
  const summaryFailed = current?.summary.status === "rejected";
  const reviewsFailed = current?.reviews.status === "rejected";

  return (
    <section aria-label="Favoritos e avaliações" className="mt-10 rounded-2xl border border-[#C39F20]/40 bg-[#111] p-5">
      {!loadingAuth && <FavoriteButton key={(uid ?? "") + ":" + role} companyId={companyId} uid={uid} role={role} />}
      <h2 className="mt-8 text-2xl font-bold">Avaliações</h2>
      {!current && <p role="status">Carregando avaliações...</p>}
      {summaryFailed && <p role="alert" className="mt-2 text-red-300">Não foi possível carregar o resumo das avaliações.</p>}
      {reviewsFailed && <p role="alert" className="mt-2 text-red-300">Não foi possível carregar a lista de avaliações.</p>}
      {(summaryFailed || reviewsFailed) && (
        <button type="button" onClick={reload} className="my-2 underline">Recarregar avaliações</button>
      )}
      {stats && (
        <p className="mt-2 text-gray-300">
          {stats.total
            ? "★ " + Number(stats.average).toFixed(1).replace(".", ",") + " · " + stats.total + " avaliações"
            : "Esta empresa ainda não tem avaliações."}
        </p>
      )}
      <p className="text-xs text-gray-400">As avaliações não representam compras verificadas. Exibimos até 100 comentários.</p>
      {reviews.map(item => (
        <article key={item.id} className="mt-4 rounded-xl bg-black p-4">
          <p className="text-[#D4AF37]">{"★".repeat(item.rating)} · {item.uid === uid ? "Sua avaliação" : "Cliente"}</p>
          {item.comment && <p className="mt-2 whitespace-pre-wrap [overflow-wrap:anywhere]">{item.comment}</p>}
        </article>
      ))}
      {!loadingAuth && clientUid && (
        <ReviewEditor key={clientUid} companyId={companyId} uid={clientUid} onChanged={reload} />
      )}
      {!loadingAuth && !uid && <p className="mt-4"><Link to="/login" className="underline">Entre para avaliar</Link></p>}
    </section>
  );
}
