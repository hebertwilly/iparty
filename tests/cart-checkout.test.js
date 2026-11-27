import test from "node:test";
import assert from "node:assert/strict";
import { CART_AUTH_SEARCH, getCheckoutClientUid, returnsToCart } from "../src/utils/cartCheckout.js";
import { buildWhatsappUrl, resolveCartWith, sanitizeCart } from "../src/utils/cart.js";

test("somente sessão de cliente confirmada pode finalizar o carrinho", () => {
  const client = { authUser: { uid: "cliente" }, userData: { role: "client" }, loadingAuth: false };
  assert.equal(getCheckoutClientUid(client), "cliente");
  assert.equal(getCheckoutClientUid({ ...client, authUser: null }), null);
  assert.equal(getCheckoutClientUid({ ...client, userData: null }), null);
  assert.equal(getCheckoutClientUid({ ...client, userData: { role: "company" } }), null);
  assert.equal(getCheckoutClientUid({ ...client, loadingAuth: true }), null);
});

test("login e cadastro aceitam apenas o retorno fixo ao carrinho", () => {
  assert.equal(returnsToCart(CART_AUTH_SEARCH), true);
  assert.equal(returnsToCart(""), false);
  assert.equal(returnsToCart("?retorno=https://example.test"), false);
  assert.equal(returnsToCart("?retorno=/empresa/dashboard"), false);
});

test("seleção restaurada mantém quantidades e gera mensagens separadas por empresa", async () => {
  const selection = [
    { companyId: "buffet", productId: "jantar", quantity: 2 },
    { companyId: "musica", productId: "dj", quantity: 1 },
  ];
  const restored = sanitizeCart(JSON.parse(JSON.stringify([...selection, selection[0]])));
  assert.deepEqual(restored, selection);
  const companies = {
    buffet: { companyName: "Buffet", slug: "buffet", contactWhatsapp: "81999999999" },
    musica: { companyName: "Música", slug: "musica", contactWhatsapp: "81988888888" },
  };
  const products = {
    jantar: { companyId: "buffet", title: "Jantar" },
    dj: { companyId: "musica", title: "DJ" },
  };
  const groups = await resolveCartWith(restored, async id => companies[id], async id => products[id]);
  const [buffet, music] = groups.map(({ company, available }) =>
    new URL(buildWhatsappUrl(company, available, "https://iparty.example")));
  assert.equal(buffet.pathname, "/5581999999999");
  assert.match(buffet.searchParams.get("text"), /2× Jantar/);
  assert.doesNotMatch(buffet.searchParams.get("text"), /DJ/);
  assert.equal(music.pathname, "/5581988888888");
  assert.match(music.searchParams.get("text"), /1× DJ/);
  assert.doesNotMatch(music.searchParams.get("text"), /Jantar/);
});
