import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.IPARTY_PLAYWRIGHT_MODULE || "../.tools/node_modules/playwright");
const origin = "http://127.0.0.1:5173";
const viewportSizes = {
  desktop: { width: 1440, height: 900 },
  tablet: { width: 820, height: 1180 },
  mobile: { width: 390, height: 844 },
};

let browser;

test.before(async () => {
  const config = await fetch(origin + "/src/firebase/app.js", { signal: AbortSignal.timeout(5000) }).then(response => response.text());
  assert.match(config, /"VITE_USE_EMULATORS"\s*:\s*"true"/);
  const hub = await fetch("http://127.0.0.1:4400/emulators", { signal: AbortSignal.timeout(5000) }).then(response => response.json());
  assert.equal(hub.firestore.port, 8080);
  browser = await chromium.launch({ channel: "chrome", headless: true });
});

test.after(() => browser?.close());

async function runInBrowser(viewport, options, action) {
  const context = await browser.newContext({ viewport, ...options });
  try {
    await context.route(url => url.hostname !== "127.0.0.1" || !["5173", "8080", "9099"].includes(url.port), route => route.abort());
    const page = await context.newPage();
    page.setDefaultTimeout(12000);
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await action(page);
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
  }
}

const title = page => page.getByRole("heading", { name: /Encontre fornecedores para o seu evento/ });
const primary = page => page.getByRole("main").getByRole("link", { name: "Explorar empresas", exact: true });
const navigateHome = async page => {
  await page.goto(origin, { waitUntil: "domcontentloaded" });
  await title(page).waitFor();
};
const noHorizontalOverflow = page => page.evaluate(() => {
  return globalThis.document.documentElement.scrollWidth <= globalThis.document.documentElement.clientWidth + 1;
});

const readHeader = page => page.locator(".landing-header-inner").evaluate(node => {
  const { top, left, width, height } = node.getBoundingClientRect();
  const { backdropFilter, backgroundImage, borderRadius } = globalThis.getComputedStyle(node);
  return { top, left, width, height, backdropFilter, backgroundImage, borderRadius };
});

async function checkHeroGradient(page) {
  const style = await title(page).locator("em").evaluate(node => {
    const { backgroundClip, backgroundImage, color } = globalThis.getComputedStyle(node);
    return { backgroundClip, backgroundImage, color };
  });
  assert.equal(style.backgroundClip, "text");
  assert.equal(style.color, "rgba(0, 0, 0, 0)");
  assert.equal(style.backgroundImage, "linear-gradient(90deg, rgb(255, 255, 255), rgb(215, 192, 121) 50%, rgb(195, 159, 32))");
}

async function checkPublicCatalog(page) {
  await page.waitForURL(origin + "/explorar");
  await page.getByRole("heading", { name: "Empresas", exact: true }).waitFor();
  await page.getByRole("link", { name: "Minha conta" }).waitFor();
  assert.equal(await page.getByRole("link", { name: "Minha conta" }).getAttribute("href"), "/login");
  await page.getByRole("link", { name: "IParty", exact: true }).click();
  await page.waitForURL(origin + "/");
  await title(page).waitFor();
}

test("desktop: CTAs, teclado, catálogo visitante e retorno", { timeout: 95000 }, async () => {
  await runInBrowser(viewportSizes.desktop, {}, async page => {
    await navigateHome(page);
    assert.ok(await noHorizontalOverflow(page));
    await checkHeroGradient(page);
    await page.getByText("Explore o catálogo sem cadastro.", { exact: true }).waitFor();
    assert.equal(await title(page).evaluate(node => globalThis.getComputedStyle(node).animationName), "landing-reveal");
    await page.setViewportSize({ width: 1296, height: 900 });
    const panel = await readHeader(page);
    const companySignUp = await page.getByRole("banner").getByRole("link", { name: "Criar conta empresa" }).boundingBox();
    assert.ok(companySignUp.x + companySignUp.width <= panel.left + panel.width - 37);
    await page.setViewportSize(viewportSizes.desktop);
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Ir para o conteúdo" });
    assert.equal(await skip.evaluate(node => node === globalThis.document.activeElement), true);
    await page.keyboard.press("Enter");
    await page.waitForFunction(() => globalThis.document.activeElement?.id === "conteudo");
    await page.keyboard.press("Tab");
    assert.equal(await primary(page).evaluate(node => node === globalThis.document.activeElement && globalThis.getComputedStyle(node).outlineStyle === "solid"), true);
    await page.keyboard.press("Enter");
    await checkPublicCatalog(page);

    const header = page.getByRole("banner");
    await header.getByRole("link", { name: "Explorar empresas" }).click();
    await checkPublicCatalog(page);
    await page.getByRole("contentinfo").getByRole("link", { name: "Explorar empresas" }).click();
    await checkPublicCatalog(page);
    await header.getByRole("link", { name: "Entrar", exact: true }).click();
    await page.waitForURL(origin + "/login");
    await page.locator('form input[name="email"]').waitFor();
  });
});

test("rolagem: header original fixo e revelação vertical, lateral e escalonada", { timeout: 60000 }, async () => {
  await runInBrowser(viewportSizes.desktop, {}, async page => {
    await navigateHome(page);
    const categories = page.locator("#categorias");
    const steps = page.locator("#como-funciona");
    const partner = page.locator("#para-empresas");
    const header = page.getByRole("banner");
    const glass = await readHeader(page);
    assert.deepEqual([glass.top, glass.left, glass.width, glass.height, glass.borderRadius], [8, 75, 1290, 66, "16px"]);
    assert.equal(glass.backdropFilter, "blur(12px)");
    assert.match(glass.backgroundImage, /rgba\(40, 40, 40, 0\.78\) 76%, rgba\(195, 159, 32, 0\.82\) 100%/);
    assert.equal(await partner.locator("[data-entered]").count(), 0);
    await header.getByRole("link", { name: "Categorias", exact: true }).click();
    await page.waitForURL(/#categorias$/);
    await categories.locator("li[data-entered]").last().waitFor();
    await page.waitForFunction(() => globalThis.scrollY > 100);
    await header.locator('a[aria-current="location"]:visible', { hasText: "Categorias" }).waitFor();
    const delays = await categories.locator("li").evaluateAll(items => items.slice(0, 5).map(item => globalThis.getComputedStyle(item).animationDelay));
    assert.equal(new Set(delays).size, 5);

    await header.getByRole("link", { name: "Como funciona" }).click();
    await steps.locator('[data-reveal="from-left"][data-entered]').waitFor();
    const animation = await steps.locator('[data-reveal="from-left"]').evaluate(node => {
      const { animationName, animationDuration } = globalThis.getComputedStyle(node);
      return { animationName, animationDuration };
    });
    assert.deepEqual(animation, { animationName: "landing-scroll-reveal", animationDuration: "0.92s" });

    await page.evaluate(() => globalThis.scrollTo({ top: globalThis.document.documentElement.scrollHeight, behavior: "instant" }));
    await partner.locator('[data-reveal="from-right"][data-entered]').waitFor();
    assert.deepEqual(await readHeader(page), glass);
    await page.evaluate(() => globalThis.scrollTo({ top: 0, behavior: "instant" }));
    await page.waitForFunction(() => globalThis.scrollY === 0);
    assert.equal(await partner.locator("[data-entered]").count(), 2);
    assert.ok(await noHorizontalOverflow(page));
  });
});

test("tablet e celular: menu por toque e teclado, catálogo e cadastros", { timeout: 95000 }, async () => {
  for (const viewport of [viewportSizes.tablet, viewportSizes.mobile]) {
    await runInBrowser(viewport, { isMobile: true, hasTouch: true }, async page => {
      await navigateHome(page);
      assert.ok(await noHorizontalOverflow(page));
      await checkHeroGradient(page);
      const glass = await readHeader(page);
      assert.deepEqual([glass.top, glass.left, glass.width, glass.height], [8, 16, viewport.width - 32, 66]);
      await page.evaluate(() => globalThis.scrollTo({ top: 400, behavior: "instant" }));
      assert.deepEqual(await readHeader(page), glass);
      const menu = name => page.getByRole("button", { name, exact: true });
      const navigacao = page.getByRole("navigation", { name: "Navegação principal" });
      assert.equal(await navigacao.count(), 0);
      await menu("Abrir menu").tap();
      const close = menu("Fechar menu");
      assert.equal(await close.getAttribute("aria-expanded"), "true");
      const explore = navigacao.getByRole("link", { name: "Explorar empresas" });
      await explore.focus();
      await page.keyboard.press("Escape");
      assert.equal(await menu("Abrir menu").evaluate(node => node === globalThis.document.activeElement), true);
      await menu("Abrir menu").tap();
      await explore.tap();
      await checkPublicCatalog(page);

      if (viewport === viewportSizes.mobile) {
        await primary(page).tap();
        await checkPublicCatalog(page);
        await page.getByRole("main").getByRole("link", { name: "Cadastrar minha empresa", exact: true }).first().tap();
        await page.waitForURL(origin + "/cadastro/empresa");
        await page.getByRole("heading", { level: 1 }).waitFor();
        await navigateHome(page);
        await menu("Abrir menu").tap();
        await navigacao.getByRole("link", { name: "Criar conta", exact: true }).tap();
        await page.waitForURL(origin + "/cadastro/cliente");
        await page.getByRole("heading", { level: 1 }).waitFor();
      }
    });
  }
});

test("movimento reduzido e conteúdo legível quando o observador não funciona", { timeout: 55000 }, async () => {
  await runInBrowser(viewportSizes.mobile, { reducedMotion: "reduce" }, async page => {
    await navigateHome(page);
    await page.getByRole("button", { name: "Abrir menu" }).click();
    assert.equal(await page.locator("#landing-mobile-nav").evaluate(node => globalThis.getComputedStyle(node).transitionDuration), "0s");
    await page.keyboard.press("Escape");
    const partner = page.locator("#para-empresas");
    await partner.scrollIntoViewIfNeeded();
    await partner.locator("[data-entered]").first().waitFor();
    const motion = await page.locator(".landing-hero-enter, .landing-hero-light, [data-entered]").evaluateAll(nodes => nodes.map(node => globalThis.getComputedStyle(node).animationName));
    assert.ok(motion.every(name => name === "none"));
    await checkHeroGradient(page);
    assert.equal(await page.locator("html").evaluate(node => globalThis.getComputedStyle(node).scrollBehavior), "auto");
    assert.ok(await noHorizontalOverflow(page));
  });

  await runInBrowser(viewportSizes.mobile, {}, async page => {
    await page.addInitScript(() => { globalThis.IntersectionObserver = undefined; });
    await navigateHome(page);
    const partner = page.getByRole("region", { name: "Seu trabalho merece ser encontrado." });
    await partner.scrollIntoViewIfNeeded();
    assert.equal(await partner.locator("[data-entered]").count(), 0);
    assert.deepEqual(await page.locator("[data-reveal]").evaluateAll(nodes => [...new Set(nodes.map(node => globalThis.getComputedStyle(node).opacity))]), ["1"]);
    assert.ok(await noHorizontalOverflow(page));
  });
});

test("consulta local do catálogo com visitante e região sintética", { timeout: 55000 }, async () => {
  await runInBrowser(viewportSizes.desktop, {}, async page => {
    await page.addInitScript(() => globalThis.localStorage.setItem("iparty:selected-location", JSON.stringify({ city: "Cidade Sintética da Landing", state: "PR" })));
    await navigateHome(page);
    await primary(page).click();
    await page.waitForURL(origin + "/explorar");
    await page.getByText(/Nenhuma empresa encontrada/i).waitFor();
    assert.equal(await page.getByRole("link", { name: "Minha conta" }).getAttribute("href"), "/login");
  });
});
