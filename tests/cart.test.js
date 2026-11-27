import test from "node:test";
import assert from "node:assert/strict";
import { addCartItem, buildWhatsappMessage, buildWhatsappUrl, normalizeWhatsapp, resolveCartWith, sanitizeCart, updateCartItem } from "../src/utils/cart.js";

test("carrinho guarda apenas IDs e quantidades válidas de empresas distintas", () => {
  const a = addCartItem([], "empresa-a", "produto-1");
  const b = addCartItem(a, "empresa-b", "produto-1");
  const c = addCartItem(b, "empresa-a", "produto-1");
  assert.deepEqual(c, [
    { companyId: "empresa-a", productId: "produto-1", quantity: 2 },
    { companyId: "empresa-b", productId: "produto-1", quantity: 1 },
  ]);
  assert.deepEqual(updateCartItem(c, "empresa-a", "produto-1", 0), [c[1]]);
  assert.deepEqual(sanitizeCart([{ ...c[0], title: "não persistir", quantity: 100 }, c[1]]), [c[1]]);
});

test("WhatsApp normaliza número brasileiro e codifica mensagem por empresa", () => {
  const company = { companyName: "Festa & Cia", slug: "festa-cia", contactWhatsapp: "(81) 99999-9999" };
  const items = [{ product: { title: "Decoração dourada" }, quantity: 2 }];
  assert.equal(normalizeWhatsapp(company.contactWhatsapp), "5581999999999");
  assert.equal(normalizeWhatsapp("123"), null);
  const url = buildWhatsappUrl(company, items, "https://iparty.example");
  assert.equal(new URL(url).host, "wa.me");
  assert.equal(new URL(url).pathname, "/5581999999999");
  assert.equal(new URL(url).searchParams.get("text"), buildWhatsappMessage(company, items, "https://iparty.example"));
  assert.match(new URL(url).searchParams.get("text"), /2× Decoração dourada/);
  assert.equal(buildWhatsappUrl({ ...company, contactWhatsapp: "invalid" }, items, "https://iparty.example"), null);
});

test("revisão separa empresas e bloqueia produto removido ou de outra empresa", async () => {
  const items = [
    { companyId: "a", productId: "p1", quantity: 2 },
    { companyId: "a", productId: "p2", quantity: 1 },
    { companyId: "b", productId: "p3", quantity: 1 },
  ];
  const groups = await resolveCartWith(items,
    async (id) => ({ id, companyName: id }),
    async (id) => id === "p1" ? { id, companyId: "a", title: "Buffet" }
      : id === "p2" ? null : { id, companyId: "a", title: "Outro dono" });
  assert.equal(groups.length, 2);
  assert.deepEqual(groups.map((group) => group.companyId), ["a", "b"]);
  assert.equal(groups[0].available.length, 1);
  assert.equal(groups[0].unavailable.length, 1);
  assert.equal(groups[1].available.length, 0);
  assert.equal(groups[1].unavailable.length, 1);
});

test("contato inválido e empresa desativada impedem solicitação; revisão usa preço atual", async () => {
  for (const value of ["00000000000", "00123456789", "123", "abcdefghijk", "5511800000000"]) assert.equal(normalizeWhatsapp(value), null);
  const selected = [{ companyId: "a", productId: "p", quantity: 1 }];
  const inactive = await resolveCartWith(selected, async () => null, async () => ({ companyId: "a" }));
  assert.equal(inactive[0].available.length, 0);
  const active = await resolveCartWith(selected, async () => ({ id: "a" }), async () => ({ companyId: "a", pricing: { showPrice: true, value: 450, label: "por evento" } }));
  assert.equal(active[0].available[0].product.pricing.value, 450);
});
