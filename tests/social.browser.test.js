import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createRequire } from "node:module";
import { initializeApp, deleteApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.IPARTY_PLAYWRIGHT_MODULE || "../.tools/node_modules/playwright");
const origin = "http://127.0.0.1:5173";
const projectId = "demo-iparty-rules";
const password = "ContaSintetica123!";
if (process.env.FIRESTORE_EMULATOR_HOST !== "127.0.0.1:8080"
  || process.env.FIREBASE_AUTH_EMULATOR_HOST !== "127.0.0.1:9099") {
  throw new Error("A jornada exige Auth e Firestore em loopback.");
}

test.before(async () => {
  const hub = await fetch("http://127.0.0.1:4400/emulators", { signal: AbortSignal.timeout(5000) }).then(r => r.json());
  assert.equal(hub.firestore.port, 8080);
  assert.equal(hub.auth.port, 9099);
  const clientConfig = await fetch(origin + "/src/firebase/app.js", { signal: AbortSignal.timeout(5000) }).then(r => r.text());
  assert.match(clientConfig, /"VITE_USE_EMULATORS"\s*:\s*"true"/);
  assert.match(clientConfig, /demo-iparty-rules/);
});

for (const [viewport, mobile] of [["desktop", false], ["viewport móvel", true]]) {
  test("Sprint 7 no Chrome — " + viewport, { timeout: 180000 }, async () => {
    const app = initializeApp({ projectId }, randomUUID());
    const auth = getAuth(app);
    const db = getFirestore(app);
    const suffix = randomUUID();
    const city = "Cidade Sintetica " + suffix;
    const high = { id: "zeta-" + suffix, name: "Zeta " + suffix.slice(0, 6) };
    const low = { id: "alfa-" + suffix, name: "Alfa " + suffix.slice(0, 6) };
    const saved = { id: "favorito-" + suffix, name: "Favorito " + suffix.slice(0, 6) };
    const users = [
      { uid: "client-a-" + suffix, email: "a-" + suffix + "@example.test", role: "client" },
      { uid: "client-b-" + suffix, email: "b-" + suffix + "@example.test", role: "client" },
      { uid: high.id, email: "empresa-" + suffix + "@example.test", role: "company" },
    ];
    const cleanupPaths = [high, low, saved].flatMap(company => [
      "companies/" + company.id,
      "companies/" + company.id + "/private/profile",
      ...users.filter(user => user.role === "client").flatMap(({ uid }) => [
        "favorites/" + company.id + "_" + uid, "reviews/" + company.id + "_" + uid,
      ]),
    ]);
    let browser;
    let failAggregate = false;
    let failReviewList = false;
    let rejectedAggregates = 0;
    const pageErrors = [];

    async function newPage() {
      const context = await browser.newContext({
        viewport: mobile ? { width: 390, height: 844 } : { width: 1280, height: 900 },
        isMobile: mobile,
        hasTouch: mobile,
      });
      await context.addInitScript(location => {
        if (globalThis.location.origin === "http://127.0.0.1:5173") {
          localStorage.setItem("iparty:selected-location", JSON.stringify(location));
        }
      }, { city, state: "PR" });
      await context.route(url => url.hostname !== "127.0.0.1" || !["5173", "8080", "9099"].includes(url.port), route => route.abort());
      await context.route(url => url.hostname === "127.0.0.1" && url.port === "8080" && /runAggregationQuery/i.test(url.pathname), route => {
        if (failAggregate) {
          rejectedAggregates++;
          return route.fulfill({ status: 403, json: { error: { code: 403, status: "PERMISSION_DENIED", message: "Falha sintética na agregação" } } });
        }
        return route.continue();
      });
      await context.route(url => url.origin === origin && url.pathname === "/src/services/social/socialService.js" && !url.searchParams.has("real-social-service"), route => {
        if (!failReviewList) return route.continue();
        const original = new URL(route.request().url());
        original.searchParams.set("real-social-service", "1");
        return route.fulfill({
          contentType: "text/javascript",
          body: `export * from ${JSON.stringify(original.pathname + original.search)};
            export async function listReviews() { throw new Error("Falha sintética na listagem"); }`,
        });
      });
      const page = await context.newPage();
      page.setDefaultTimeout(15000);
      page.on("pageerror", error => pageErrors.push(error.message));
      return page;
    }

    const go = (page, route) => page.goto(origin + route, { waitUntil: "domcontentloaded" });
    const profile = (page, company) => go(page, "/empresas/" + company.id);
    const button = (page, name) => page.getByRole("button", { name, exact: true });
    const text = (page, value) => page.getByText(value, { exact: true });
    async function login(page, user) {
      await go(page, "/login");
      await page.locator('input[name="email"]').fill(user.email);
      await page.locator('input[name="password"]').fill(password);
      await button(page, "Entrar").click();
      await page.waitForURL(origin + (user.role === "client" ? "/cliente/dashboard" : "/empresa/dashboard"));
    }
    async function submit(page, rating, comment, editing = false) {
      await page.getByLabel("Sua nota").selectOption(String(rating));
      await page.getByLabel("Comentário opcional").fill(comment);
      await button(page, editing ? "Atualizar avaliação" : "Enviar avaliação").click();
      try {
        await page.getByRole("article").getByText(comment, { exact: true }).waitFor();
      } catch (error) {
        const section = page.getByRole("region", { name: "Favoritos e avaliações" });
        throw new Error("O comentário não apareceu na lista. Estado da seção: " + await section.innerText({ timeout: 3000 }), { cause: error });
      }
    }
    const summary = (page, value) => text(page, value).waitFor();

    try {
      await Promise.all(users.map(async ({ uid, email, role }) => {
        await auth.createUser({ uid, email, password });
        await db.doc("users/" + uid).set({ uid, email, role, fullName: "Conta Sintética" });
      }));
      for (const company of [high, low, saved]) {
        await db.doc("companies/" + company.id).set({
          uid: company.id, ownerId: company.id, slug: company.id, companyName: company.name,
          catalogVersion: 1, isActive: true, address: { city, state: "PR" }, gallery: [], categories: ["buffet"],
        });
      }
      await db.doc("companies/" + high.id + "/private/profile").set({ address: { city, state: "PR" } });
      browser = await chromium.launch({ channel: "chrome", headless: true });
      const a = await newPage();
      const b = await newPage();
      const owner = await newPage();
      await login(a, users[0]);
      await profile(a, high);
      await summary(a, "Esta empresa ainda não tem avaliações.");
      await button(a, "Favoritar empresa").click();
      await button(a, "Remover dos favoritos").waitFor();
      await a.reload();
      await button(a, "Remover dos favoritos").waitFor();

      const again = await newPage();
      await login(again, users[0]);
      await go(again, "/favoritos");
      await again.getByRole("link", { name: high.name, exact: true }).waitFor();
      await button(again, "Remover").click();
      await text(again, "Você ainda não tem favoritos.").waitFor();
      await again.reload();
      await text(again, "Você ainda não tem favoritos.").waitFor();
      await again.context().close();

      await profile(a, saved);
      await button(a, "Favoritar empresa").click();
      await button(a, "Remover dos favoritos").waitFor();
      await db.doc("companies/" + saved.id).update({ isActive: false });
      await go(a, "/favoritos");
      await text(a, "Empresa indisponível").waitFor();
      await db.doc("companies/" + saved.id).delete();
      await a.reload();
      await text(a, "Empresa indisponível").waitFor();
      await button(a, "Remover").click();
      await text(a, "Você ainda não tem favoritos.").waitFor();

      await profile(a, high);
      await submit(a, 5, "Avaliação inicial de A");
      await summary(a, "★ 5,0 · 1 avaliações");
      await login(b, users[1]);
      await go(b, "/favoritos");
      await text(b, "Você ainda não tem favoritos.").waitFor();
      await profile(b, high);
      await button(b, "Enviar avaliação").waitFor();
      assert.equal(await button(b, "Remover avaliação").count(), 0);
      await submit(b, 3, "Avaliação de B");
      await summary(b, "★ 4,0 · 2 avaliações");
      await profile(a, low);
      await submit(a, 1, "Outra empresa, nota de A");
      await profile(b, low);
      await submit(b, 2, "Outra empresa, nota de B");
      await summary(b, "★ 1,5 · 2 avaliações");

      await go(b, "/explorar");
      const highLink = b.getByRole("link", { name: "Ver perfil de " + high.name, exact: true }).filter({ has: b.getByRole("heading", { level: 3 }) });
      const lowLink = b.getByRole("link", { name: "Ver perfil de " + low.name, exact: true }).filter({ has: b.getByRole("heading", { level: 3 }) });
      await lowLink.waitFor();
      await b.getByLabel("Ordenar por").selectOption("rating");
      assert.ok(await highLink.evaluate((element, other) => Boolean(element.compareDocumentPosition(other) & globalThis.Node.DOCUMENT_POSITION_FOLLOWING), await lowLink.elementHandle()));

      await login(owner, users[2]);
      await summary(owner, "2 avaliações recebidas.");
      await owner.getByRole("heading", { name: "4,0", exact: true }).waitFor();
      await profile(owner, high);
      assert.equal(await button(owner, "Enviar avaliação").count(), 0);

      await profile(a, high);
      await submit(a, 4, "Avaliação editada de A", true);
      await summary(a, "★ 3,5 · 2 avaliações");
      failReviewList = true;
      await profile(a, high);
      await summary(a, "Não foi possível carregar a lista de avaliações.");
      await summary(a, "★ 3,5 · 2 avaliações");
      assert.equal(await text(a, "Esta empresa ainda não tem avaliações.").count(), 0);
      failReviewList = false;
      failAggregate = true;
      await profile(a, high);
      await a.getByRole("alert").filter({ hasText: "Não foi possível carregar o resumo das avaliações." }).waitFor();
      assert.equal(await text(a, "Esta empresa ainda não tem avaliações.").count(), 0);
      await text(a, "Avaliação de B").waitFor();
      await button(a, "Favoritar empresa").click();
      await button(a, "Remover dos favoritos").waitFor();
      await submit(a, 5, "Gravada mesmo sem resumo", true);
      assert.equal(await a.getByRole("alert").filter({ hasText: "Não foi possível salvar" }).count(), 0);
      assert.ok(rejectedAggregates > 0);
      await go(owner, "/empresa/dashboard");
      await summary(owner, "Não foi possível carregar as avaliações.");
      assert.equal(await text(owner, "Nenhuma avaliação recebida.").count(), 0);
      await go(b, "/explorar");
      await summary(b, "Não foi possível carregar todas as médias de avaliação.");
      await highLink.waitFor();
      failAggregate = false;
      await button(b, "Recarregar médias").click();
      await b.getByLabel("Ordenar por").locator('option[value="rating"]:enabled').waitFor({ state: "attached" });
      await button(a, "Recarregar avaliações").click();
      await summary(a, "★ 4,0 · 2 avaliações");

      await button(a, "Remover avaliação").click();
      await summary(a, "★ 3,0 · 1 avaliações");
      await b.reload();
      await profile(b, high);
      await button(b, "Remover avaliação").click();
      await summary(b, "Esta empresa ainda não tem avaliações.");
      await go(owner, "/empresa/dashboard");
      await summary(owner, "Nenhuma avaliação recebida.");
      await owner.getByRole("heading", { name: "Ações rápidas" }).waitFor();
      await owner.getByRole("link", { name: "Editar perfil da empresa" }).waitFor();
      await owner.getByRole("link", { name: "Gerenciar serviços/produtos" }).waitFor();
      for (const metric of ["Cliques no WhatsApp", "Visualizações do perfil", "Solicitações"]) {
        assert.equal(await text(owner, metric).count(), 0);
      }
      await profile(a, high);
      await button(a, "Remover dos favoritos").waitFor();
      assert.equal(await a.getByRole("region", { name: "Favoritos e avaliações" }).evaluate(section => section.scrollWidth > section.clientWidth + 2), false);
      assert.deepEqual(pageErrors, []);
    } finally {
      await browser?.close();
      const batch = db.batch();
      for (const ref of [...cleanupPaths, ...users.map(user => "users/" + user.uid)]) batch.delete(db.doc(ref));
      await batch.commit();
      await Promise.all(users.map(user => auth.deleteUser(user.uid).catch(error => {
        if (error.code !== "auth/user-not-found") throw error;
      })));
      await deleteApp(app);
    }
  });
}
