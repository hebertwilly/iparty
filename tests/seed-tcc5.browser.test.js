import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { companies, companyUid, seedId } from "../scripts/seed-tcc5-data.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.IPARTY_PLAYWRIGHT_MODULE || "../.tools/node_modules/playwright");
const origin = "http://127.0.0.1:5173";
const password = process.env.IPARTY_SEED_PASSWORD;
const allowed = new Set([origin, "http://127.0.0.1:4175", "http://127.0.0.1:8080", "http://127.0.0.1:9099"]);

test("massa TCC5: catálogo, avaliações, mídia, favoritos e carrinho no navegador", { timeout: 155000 }, async () => {
  assert.ok(password, "Defina a senha local usada no povoamento.");
  const config = await fetch(origin + "/src/firebase/app.js", { signal: AbortSignal.timeout(5000) }).then(response => response.text());
  assert.match(config, /"VITE_USE_EMULATORS"\s*:\s*"true"/);
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
    await context.route(url => !allowed.has(url.origin), route => route.abort());
    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    const go = path => page.goto(origin + path, { waitUntil: "domcontentloaded" });
    const button = name => page.getByRole("button", { name, exact: true });
    const text = content => page.getByText(content, { exact: true });
    const card = name => page.getByRole("link", { name: "Ver perfil de " + name, exact: true })
      .filter({ has: page.getByRole("heading", { level: 3 }) });
    async function selectLocation(label, city, state, count) {
      await button(label).click();
      await page.getByLabel("Cidade", { exact: true }).fill(city);
      await page.getByLabel("Estado (UF)").fill(state);
      await button("Aplicar localização").click();
      await text(count + " empresas").waitFor();
    }
    async function openProfile(company) {
      await go("/empresas/empresa~" + companyUid(company.key));
      await page.getByRole("heading", { name: company.name, exact: true, level: 1 }).waitFor();
    }
    async function checkImage(locator) {
      await locator.scrollIntoViewIfNeeded();
      const result = await locator.evaluate(image => image.decode().then(() => ({
        url: image.currentSrc, width: image.naturalWidth, height: image.naturalHeight,
      })));
      assert.match(result.url, /^http:\/\/127\.0\.0\.1:4175\/seed-assets\//);
      assert.ok(result.width && result.height);
      return result;
    }

    const [encanto, sabor, doce, flash] = companies;
    const celebre = companies.at(-1);
    await go("/explorar");
    await selectLocation("Selecionar localização", "Curitiba", "PR", 6);
    await card(encanto.name).waitFor();
    await page.getByLabel("Ordenar por").selectOption("rating");
    const cardList = page.getByRole("link", { name: /^Ver perfil de / }).filter({ has: page.getByRole("heading", { level: 3 }) });
    await page.waitForFunction(() => globalThis.document.querySelector('#company-sort').value === "rating");
    const ranking = await cardList.evaluateAll(links => links.map(link => link.getAttribute("aria-label")));
    assert.equal(ranking[0], "Ver perfil de " + encanto.name);
    assert.equal(ranking[1], "Ver perfil de " + sabor.name);
    assert.ok(ranking.indexOf("Ver perfil de " + doce.name) > 1);
    assert.ok(ranking.indexOf("Ver perfil de " + doce.name) < ranking.indexOf("Ver perfil de " + flash.name));

    const search = page.getByRole("searchbox", { name: "Pesquisar empresas" });
    await search.fill("doce celebracao");
    await card(doce.name).waitFor();
    await text("1 empresas").waitFor();
    await search.fill("");
    await page.getByRole("region", { name: "Categorias de serviços" }).getByRole("button", { name: "Buffet", exact: true }).click();
    await text("1 empresas").waitFor();
    await card(sabor.name).waitFor();
    assert.equal(await card(encanto.name).count(), 0);
    await page.getByRole("region", { name: "Categorias de serviços" }).getByRole("button", { name: "Todos", exact: true }).click();
    await text("6 empresas").waitFor();
    await selectLocation("Curitiba - PR", "Londrina", "PR", 2);
    await card("Espaço Bella Festa").waitFor();
    await card("Drinks & Cia").waitFor();
    assert.equal(await card(encanto.name).count(), 0);

    for (const company of [encanto, sabor, celebre]) {
      await openProfile(company);
      const cover = await checkImage(page.getByRole("img", { name: "Capa de " + company.name }));
      assert.ok(cover.width > cover.height);
      await checkImage(page.getByRole("img", { name: "Logo de " + company.name }));
      if (company.ratings.length) {
        const average = company.ratings.reduce((sum, value) => sum + value, 0) / company.ratings.length;
        await text("★ " + average.toFixed(1).replace(".", ",") + " · " + company.ratings.length + " avaliações").waitFor();
      } else {
        await text("Esta empresa ainda não tem avaliações.").waitFor();
      }
      const product = company.products[0][0];
      for (const [title] of company.products) await page.getByRole("heading", { name: title, exact: true }).waitFor();
      await checkImage(page.getByRole("img", { name: product, exact: true }));
      const gallery = page.getByRole("link", { name: /Abrir imagem .* da galeria/ });
      assert.equal(await gallery.count(), company.gallery.length);
      for (const image of await gallery.getByRole("img").all()) await checkImage(image);
      if (company !== celebre) await button("Adicionar " + product + " ao carrinho").click();
    }

    await go("/carrinho");
    await text("2 itens selecionados").waitFor();
    for (const company of [encanto, sabor]) {
      await page.getByRole("heading", { name: company.name, exact: true, level: 2 }).waitFor();
      await text(company.products[0][0]).waitFor();
    }

    await go("/login");
    await page.locator('input[name="email"]').fill(seedId + "-cliente-1@iparty.example.test");
    await page.locator('input[name="password"]').fill(password);
    await button("Entrar").click();
    await page.waitForURL(origin + "/cliente/dashboard");
    await go("/favoritos");
    await page.getByRole("link", { name: encanto.name, exact: true }).waitFor();
    await page.getByRole("link", { name: "DJ Vibe Eventos", exact: true }).waitFor();
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});
