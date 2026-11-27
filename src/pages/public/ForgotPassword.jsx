import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { forgotPassword } from "../../services/auth/authService";
import { handleFirebaseError } from "../../utils/errors/handleFirebaseError";
import { CART_AUTH_SEARCH, returnsToCart } from "../../utils/cartCheckout";
export default function ForgotPassword() {
  const authSearch = returnsToCart(useLocation().search) ? CART_AUTH_SEARCH : "";
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const submit = async event => {
    event.preventDefault(); setBusy(true); setMessage(""); setError("");
    try {
      await forgotPassword(email.trim());
      setMessage("Se houver uma conta para este email, você receberá as instruções para redefinir a senha.");
    } catch (err) { setError(handleFirebaseError(err)); }
    finally { setBusy(false); }
  };
  return <main className="min-h-screen bg-black px-5 py-16 text-white">
    <form onSubmit={submit} className="mx-auto max-w-md rounded-2xl border border-[#C39F20] p-6 sm:p-10">
      <h1 className="text-2xl font-bold">Recuperar senha</h1>
      <p className="my-5 text-gray-300">Informe o email usado no cadastro.</p>
      <label htmlFor="reset-email" className="text-sm text-gray-300">Email</label>
      <input id="reset-email" type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} className="my-2 w-full rounded-xl border border-[#C39F20] bg-black p-3" />
      {error && <p role="alert" className="my-3 text-red-300">{error}</p>}
      {message && <p role="status" className="my-3 text-[#D4AF37]">{message}</p>}
      <button disabled={busy} className="mt-4 w-full rounded-xl bg-[#C39F20] p-3 font-bold text-black disabled:opacity-50">{busy ? "Enviando..." : "Enviar instruções"}</button>
      <Link to={`/login${authSearch}`} className="mt-6 inline-block text-[#D4AF37] underline">Voltar ao login</Link>
    </form>
  </main>;
}
