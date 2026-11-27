import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createRequire } from "node:module";
import { initializeApp, deleteApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.IPARTY_PLAYWRIGHT_MODULE || "../.tools/node_modules/playwright");
const published = process.env.IPARTY_NAV_PUBLISHED === "1";
const origin = published ? "https://iparty-2c098.web.app" : "http://127.0.0.1:5173";
const unique = randomUUID();
const companyUid = published ? "tcc5-v1-empresa-encanto" : "nav-empresa-" + unique;
const companyName = published ? "Encanto Eventos" : "Empresa Navegação " + unique.slice(0, 8);
const client = published ? "tcc5-v1-cliente-1" : "nav-cliente-" + unique;
const domain = published ? "@iparty.example.test" : "@example.test";
const localPassword = "NavegacaoEmulador123!";
const location = published ? { city: "Taquarituba", state: "SP" } : { city: "Cidade Teste " + unique, state: "PR" };
let localApp;
let browser;
const fixturePaths = ["users/" + client, "users/" + companyUid, "companies/" + companyUid,
  "companies/" + companyUid + "/private/profile", "favorites/" + companyUid + "_" + client];

test.before(async () => {
  if (published) {
    assert.ok(process.env.IPARTY_NAV_CLIENT_PASSWORD && process.env.IPARTY_NAV_COMPANY_PASSWORD,
      "Forneça as credenciais sintéticas fora do código");
  } else {
    assert.equal(process.env.FIRESTORE_EMULATOR_HOST, "127.0.0.1:8080");
    assert.equal(process.env.FIREBASE_AUTH_EMULATOR_HOST, "127.0.0.1:9099");
    const config = await fetch(origin + "/src/firebase/app.js").then(response => response.text());
    assert.match(config, /"VITE_USE_EMULATORS"\s*:\s*"true"/);
    assert.match(config, /demo-iparty-rules/);
    localApp = initializeApp({ projectId: "demo-iparty-rules" }, unique);
    for (const uid of [client, companyUid]) {
      await getAuth(localApp).createUser({ uid, email: uid + domain, password: localPassword });
    }
    const db = getFirestore(localApp);
    const batch = db.batch();
    const fixtures = [
      { uid: client, role: "client", fullName: "Cliente Navegação" },
      { uid: companyUid, role: "company", displayName: companyName },
      { uid: companyUid, ownerId: companyUid, companyName, catalogVersion: 1, isActive: true,
        slug: "empresa~" + companyUid, address: location, categories: ["decoracao"], gallery: [] },
      { email: companyUid + domain, address: location },
      { uid: client, companyId: companyUid },
    ];
    fixtures.forEach((data, i) => batch.create(db.doc(fixturePaths[i]), data));
    await batch.commit();
  }
  browser = await chromium.launch({ channel: "chrome", headless: true });
});

test.after(async () => {
  await browser?.close();
  if (!localApp) return;
  try {
    const db = getFirestore(localApp);
    const batch = db.batch();
    fixturePaths.forEach(path => batch.delete(db.doc(path)));
    await Promise.all([batch.commit(), getAuth(localApp).deleteUsers([client, companyUid])]);
  } finally {
    await deleteApp(localApp);
  }
});

async function openPage(mobile, rejectModule = () => false) {
  const context = await browser.newContext({
    viewport: mobile ? { width: 390, height: 844 } : { width: 1366, height: 850 }, isMobile: mobile, hasTouch: mobile,
    serviceWorkers: "block", reducedMotion: "reduce",
  });
  await context.addInitScript(({ origin, location }) => {
    if (globalThis.location.origin === origin) localStorage.setItem("iparty:selected-location", JSON.stringify(location));
  }, { origin, location });
  await context.route("**/*", route => {
    const url = new URL(route.request().url());
    const { hostname, pathname, port } = url;
    if (!published && (hostname !== "127.0.0.1" || !["5173", "8080", "9099"].includes(port))) return route.abort();
    if (published && hostname === "firestore.googleapis.com" && route.request().method() !== "GET" &&
        !/\/Listen\/channel$|:(runQuery|runAggregationQuery|batchGet)$/.test(pathname)) return route.abort();
    if (published && /(^|\.)googleapis\.com$/.test(hostname) && /accounts:(signUp|update|delete|sendOobCode|resetPassword)$/.test(pathname)) {
      return route.abort();
    }
    if (url.origin === origin && rejectModule(pathname)) {
      return route.fulfill({ status: 200, contentType: "text/html", body: "<!doctype html><html><body>SPA antiga</body></html>" });
    }
    return route.continue();
  });
  const page = await context.newPage();
  page.setDefaultTimeout(18000);
  return { page, context };
}

const go = (page, path) => page.goto(origin + path, { waitUntil: "commit", timeout: 30000 });
const header = page => page.locator("header").first();
const brand = page => header(page).getByRole("link", { name: /^I\s?Party(?:, início)?$/i });
async function login(page, uid, role) {
  const title = role === "company" ? "IPARTY_NAV_COMPANY_PASSWORD" : "IPARTY_NAV_CLIENT_PASSWORD";
  await go(page, "/login");
  await page.locator('input[name="email"]').fill(uid + domain);
  await page.locator('input[name="password"]').fill(published ? process.env[title] : localPassword);
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await page.waitForURL(origin + (role === "company" ? "/empresa/dashboard" : "/cliente/dashboard"));
}

for (const mobile of [false, true]) {
  test("navegação por perfil — " + (mobile ? "mobile" : "desktop"), { timeout: 150000 }, async () => {
    const { page, context } = await openPage(mobile);
    const errors = [];
    page.on("pageerror", error => errors.push(error.name));
    try {
      await go(page, "/");
      if (mobile) await header(page).getByRole("button", { name: "Abrir menu" }).click();
      await header(page).getByRole("link", { name: "Explorar empresas", exact: true }).filter({ visible: true }).click();
      await page.waitForURL(origin + "/explorar");
      const card = page.getByRole("link", { name: "Ver perfil de " + companyName, exact: true }).filter({ has: page.getByRole("heading", { level: 3 }) });
      await card.click();
      await page.getByRole("heading", { name: companyName, level: 1 }).waitFor();
      await brand(page).click();
      await page.waitForURL(origin + "/");

      await login(page, client, "client");
      await header(page).getByRole("link", { name: "Favoritos", exact: true }).click();
      await page.waitForURL(origin + "/favoritos");
      await page.getByRole("link", { name: companyName, exact: true }).click();
      await page.getByRole("heading", { name: companyName, level: 1 }).waitFor();
      await header(page).getByRole("link", { name: "Favoritos", exact: true }).click();
      await page.getByRole("heading", { name: "Meus favoritos" }).waitFor();
      await page.reload({ waitUntil: "commit" });
      await page.getByRole("link", { name: companyName, exact: true }).waitFor();
      await header(page).getByRole("link", { name: /^Carrinho,/ }).click();
      await page.getByRole("link", { name: "Continuar explorando" }).click();
      await page.waitForURL(origin + "/explorar");
      await go(page, "/favoritos");
      await brand(page).click();
      await page.waitForURL(origin + "/explorar");
      await page.getByRole("searchbox", { name: "Pesquisar empresas" }).filter({ visible: true }).waitFor();
      const account = header(page).getByRole("button", { name: "Meu perfil" });
      if (mobile) await account.tap();
      else { await account.focus(); await account.press("Enter"); }
      assert.equal(await account.getAttribute("aria-expanded"), "true");
      if (!mobile) {
        await account.press("Escape");
        assert.equal(await account.getAttribute("aria-expanded"), "false");
        assert.equal(await account.evaluate(element => element === globalThis.document.activeElement), true);
        await account.press("Space");
      }
      const accountLinks = header(page).getByRole("navigation", { name: "Minha conta" });
      await accountLinks.getByRole("link", { name: "Meu carrinho" }).click();
      await page.waitForURL(origin + "/carrinho");
      await page.getByRole("heading", { name: "Carrinho", exact: true }).waitFor();
      await header(page).getByRole("button", { name: "Meu perfil" }).click();
      await accountLinks.getByRole("button", { name: "Sair", exact: true }).click();
      await page.waitForURL(origin + "/explorar");
      await header(page).getByRole("link", { name: "Minha conta" }).waitFor();
      assert.equal(await header(page).getByRole("link", { name: "Favoritos" }).count(), 0);

      await login(page, companyUid, "company");
      await page.getByRole("link", { name: "Gerenciar serviços/produtos" }).click();
      await page.waitForURL(origin + "/empresa/produtos");
      await page.getByRole("heading", { name: /produtos|serviços/i, level: 1 }).waitFor();
      await brand(page).click();
      await page.waitForURL(origin + "/empresa/dashboard");
      await go(page, "/empresa/galeria");
      await brand(page).waitFor();
      await page.reload({ waitUntil: "commit" });
      await brand(page).click();
      await page.waitForURL(origin + "/empresa/dashboard");
      assert.equal(await header(page).getByRole("link", { name: "Favoritos" }).count(), 0);
      await header(page).getByRole("button", { name: "Sair" }).click();
      await page.waitForURL(origin + "/explorar");
      await go(page, "/favoritos");
      await page.waitForURL(origin + "/login");
      assert.deepEqual(errors, []);
    } finally {
      await context.close();
    }
  });
}

test("chunk que recebe HTML: tela de recuperação, tentativa manual e sessão preservada", { timeout: 120000 }, async () => {
  let broken = true;
  const { page, context } = await openPage(false, path => broken && /(?:Favorites-[\w-]+\.js|Favorites\.jsx)$/.test(path));
  const documents = [];
  page.on("request", request => { if (request.isNavigationRequest()) documents.push(request.url()); });
  try {
    await login(page, client, "client");
    const count = documents.length;
    await header(page).getByRole("link", { name: "Favoritos" }).click();
    const alert = page.getByRole("alert").filter({ hasText: "Não foi possível carregar esta página." });
    await alert.waitFor();
    assert.equal(documents.length, count, "A rota não pode recarregar sozinha");
    await page.getByRole("button", { name: "Atualizar página" }).click();
    await alert.waitFor();
    assert.equal(documents.length, count + 1, "A falha persistente permite exatamente a tentativa pedida");
    broken = false;
    await page.getByRole("button", { name: "Atualizar página" }).click();
    await page.getByRole("heading", { name: "Meus favoritos" }).waitFor();
    await page.getByRole("link", { name: companyName, exact: true }).waitFor();
    assert.equal(documents.length, count + 2);
    assert.equal(page.url(), origin + "/favoritos");
  } finally {
    await context.close();
  }
});

test("chunk do perfil indisponível não invalida a sessão do Firebase", { timeout: 90000 }, async () => {
  let broken = true;
  const { page, context } = await openPage(false, path => broken && /\/userService(?:-[\w-]+)?\.js$/.test(path));
  try {
    await go(page, "/login");
    await page.locator('input[name="email"]').fill(client + domain);
    await page.locator('input[name="password"]').fill(published ? process.env.IPARTY_NAV_CLIENT_PASSWORD : localPassword);
    await page.getByRole("button", { name: "Entrar", exact: true }).click();
    await page.getByText("Não foi possível carregar esta página.", { exact: true }).waitFor();
    assert.equal(page.url(), origin + "/login");
    broken = false;
    await page.getByRole("button", { name: "Atualizar página" }).click();
    await page.waitForURL(origin + "/cliente/dashboard");
    await header(page).getByRole("link", { name: "Favoritos", exact: true }).waitFor();
  } finally {
    await context.close();
  }
});
