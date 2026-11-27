import { useEffect, useId, useRef } from "react";
export default function ConfirmDialog({ open, title, message, busy = false, onConfirm, onCancel }) {
  const ref = useRef(null);
  const titleId = useId();
  useEffect(() => {
    if (open && !ref.current.open) ref.current.showModal();
    if (!open && ref.current.open) ref.current.close();
  }, [open]);
  return <dialog ref={ref} aria-labelledby={titleId} onCancel={event => { event.preventDefault(); if (!busy) onCancel(); }} className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-[#C39F20]/60 bg-[#111111] p-6 text-white backdrop:bg-black/70">
    <h2 id={titleId} className="text-xl font-bold">{title}</h2>
    <p className="mt-4 text-gray-300">{message}</p>
    <div className="mt-6 flex flex-wrap justify-end gap-3">
      <button type="button" autoFocus disabled={busy} onClick={onCancel} className="rounded-xl border border-white/30 px-4 py-2 disabled:opacity-50">Cancelar</button>
      <button type="button" disabled={busy} onClick={onConfirm} className="rounded-xl bg-[#C39F20] px-4 py-2 font-bold text-black disabled:opacity-50">{busy ? "Excluindo..." : "Confirmar exclusão"}</button>
    </div>
  </dialog>;
}
