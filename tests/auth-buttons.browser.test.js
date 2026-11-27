import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.IPARTY_PLAYWRIGHT_MODULE || "../.tools/node_modules/playwright");
const origin = "http://127.0.0.1:5173";
const desktop = { width: 1440, height: 900 };
const mobile = { width: 390, height: 844 };
let browser;

test.before(async () => {
  const config = await fetch(origin + "/src/firebase/app.js", { signal: AbortSignal.timeout(5000) }).then(response => response.text());
  assert.match(config, /"VITE_USE_EMULATORS"\s*:\s*"true"/);
  browser = await chromium.launch({ channel: "chrome", headless: true });
});

test.after(() => browser?.close());

async function usePage(viewport, action) {
  const context = await browser.newContext({ viewport });
  try {
    await context.route(url => url.origin !== origin, route => route.abort());
    const page = await context.newPage();
    page.setDefaultTimeout(12000);
    await action(page);
  } finally {
    await context.close();
  }
}

const go = (page, path) => page.goto(origin + path, { waitUntil: "domcontentloaded" });
const style = locator => locator.evaluate(node => {
  const { backgroundColor, backgroundImage, borderRadius, borderWidth, color, opacity, outlineStyle } = globalThis.getComputedStyle(node);
  return { backgroundColor, backgroundImage, borderRadius, borderWidth, color, opacity, outlineStyle };
});
const fill = (page, name, value) => page.locator(`input[name="${name}"]`).fill(value);

test("botões de acesso do header no desktop e no menu móvel", { timeout: 45000 }, async () => {
  for (const viewport of [desktop, mobile]) {
    await usePage(viewport, async page => {
      await go(page, "/");
      const header = page.getByRole("banner");
      if (viewport === mobile) await header.getByRole("button", { name: "Abrir menu" }).click();
      const nav = header.getByRole("navigation", { name: "Navegação principal" });
      const enter = nav.getByRole("link", { name: "Entrar", exact: true });
      const company = nav.getByRole("link", { name: "Criar conta empresa", exact: true });
      assert.equal(await enter.getAttribute("href"), "/login");
      assert.equal((await style(enter)).backgroundColor, "rgb(25, 21, 15)");
      assert.match((await style(company)).backgroundImage, /linear-gradient/);
      assert.equal(await company.getAttribute("href"), "/cadastro/empresa");
      assert.equal(await nav.getByRole("link", { name: "Criar conta", exact: true }).getAttribute("href"), "/cadastro/cliente");
      if (viewport === desktop) {
        assert.equal(await nav.getByRole("link", { name: "Login empresa", exact: true }).getAttribute("href"), "/login");
        assert.equal(await company.locator("svg").count(), 1);
      }
      await nav.getByRole("link", { name: "Explorar empresas", exact: true }).click();
      await page.waitForURL(origin + "/explorar");
      await page.getByRole("heading", { name: "Empresas", exact: true }).waitFor();
    });
  }
});

const scenarios = [
  { path: "/login?retorno=carrinho", endpoint: "signInWithPassword", idle: "Entrar", pending: "Entrando...", height: 58, viewport: desktop },
  { path: "/cadastro/cliente?retorno=carrinho", endpoint: "signUp", idle: "Cadastrar", pending: "Cadastrando...", height: 60, viewport: mobile },
  { path: "/cadastro/empresa", endpoint: "signUp", idle: "Cadastrar", pending: "Cadastrando...", height: 60, viewport: desktop },
];

test("headers de autenticação: variantes, foco e destinos no desktop e no móvel", { timeout: 95000 }, async () => {
  for (const viewport of [desktop, mobile]) {
    await usePage(viewport, async page => {
      const entries = [
        ["/login?retorno=carrinho", viewport === desktop ? "Conta cliente" : "Cliente", "/cadastro/cliente?retorno=carrinho",
          viewport === desktop ? "Conta empresa" : "Empresa", "/cadastro/empresa"],
        ["/cadastro/cliente?retorno=carrinho", "Para Empresas", "/cadastro/empresa", "Entrar", "/login?retorno=carrinho"],
        ["/cadastro/empresa", "Quero criar conta cliente", "/cadastro/cliente", "Entrar", "/login"],
      ];
      for (const [path, primaryName, primaryHref, secondaryName, secondaryHref] of entries) {
        await page.mouse.move(0, 0);
        await go(page, path);
        const header = page.locator("main > header");
        const primary = header.getByRole("link", { name: primaryName, exact: true });
        const secondary = header.getByRole("link", { name: secondaryName, exact: true });
        assert.equal(await primary.getAttribute("href"), primaryHref);
        assert.equal(await secondary.getAttribute("href"), secondaryHref);
        assert.match((await style(primary)).backgroundImage, /linear-gradient/);
        assert.equal((await style(secondary)).backgroundColor, "rgb(25, 21, 15)");
        const bounds = await header.boundingBox();
        for (const button of [primary, secondary]) {
          const { x, y, width, height } = await button.boundingBox();
          assert.ok(x >= bounds.x && x + width <= bounds.x + bounds.width + 1);
          assert.ok(y >= bounds.y && y + height <= bounds.y + bounds.height + 1);
        }

        await secondary.hover();
        await page.waitForFunction(() => {
          const element = globalThis.document.querySelector("main > header .iparty-auth-button--outline:hover");
          return element && globalThis.getComputedStyle(element).backgroundColor === "rgb(56, 44, 28)";
        });
        await primary.focus();
        await page.keyboard.press("Shift+Tab");
        await page.keyboard.press("Tab");
        assert.equal((await style(primary)).outlineStyle, "solid");
        await page.keyboard.press("Enter");
        await page.waitForURL(origin + primaryHref);
        await page.locator("form").waitFor();

        await go(page, path);
        await secondary.click();
        await page.waitForURL(origin + secondaryHref);
        await page.locator("form").waitFor();
      }
    });
  }
});

for (const { path, endpoint, idle, pending, height, viewport } of scenarios) {
  test(path.split("?")[0] + ": estilo original e estado de envio", { timeout: 42000 }, async () => {
    await usePage(viewport, async page => {
      const requestReached = Promise.withResolvers();
      const respond = Promise.withResolvers();
      await page.route(url => url.hostname === "127.0.0.1" && url.port === "9099" && url.pathname.endsWith("accounts:" + endpoint), async route => {
        const headers = {
          "access-control-allow-origin": "*",
          "access-control-allow-headers": route.request().headers()["access-control-request-headers"] || "*",
          "access-control-allow-methods": "POST, OPTIONS",
        };
        if (route.request().method() === "OPTIONS") return route.fulfill({ status: 204, headers });
        requestReached.resolve(route.request().postDataJSON());
        await respond.promise;
        return route.fulfill({ status: 400, headers, json: { error: { code: 400, message: "INVALID_EMAIL" } } });
      });
      await page.route("https://viacep.com.br/ws/00000000/json/", route => route.fulfill({
        json: { logradouro: "Rua Sintética", bairro: "Bairro Sintético", localidade: "Cidade Sintética", uf: "PR" },
        headers: { "access-control-allow-origin": "*" },
      }));

      try {
        await go(page, path);
        const form = page.locator("form");
        const submit = form.getByRole("button", { name: idle, exact: true });
        await submit.waitFor();
        assert.equal(Math.round((await submit.boundingBox()).height), height);
        const initial = await style(submit);
        assert.equal(initial.backgroundImage, "none");
        const isLogin = path.startsWith("/login");
        if (isLogin) {
          assert.equal(initial.borderWidth, "2px");
          assert.equal(initial.color, "rgb(195, 159, 32)");
          assert.match(await submit.getAttribute("class"), /\brounded-full\b/);
        } else {
          assert.equal(initial.backgroundColor, "rgb(195, 159, 32)");
          assert.equal(initial.borderRadius, "16px");
        }

        const email = "botoes@example.test";
        await fill(page, "email", email);
        await fill(page, "password", "SenhaSintetica123!");
        if (isLogin) {
          assert.equal(await page.getByRole("link", { name: "Conta cliente" }).getAttribute("href"), "/cadastro/cliente?retorno=carrinho");
          assert.equal(await page.getByRole("link", { name: "Conta empresa" }).getAttribute("href"), "/cadastro/empresa");
          assert.equal(await form.getByRole("link", { name: "Esqueceu a senha?" }).getAttribute("href"), "/recuperar-senha?retorno=carrinho");
        } else {
          await fill(page, "confirmPassword", "SenhaSintetica123!");
          const headerLogin = page.locator("header").getByRole("link", { name: "Entrar", exact: true });
          assert.equal((await style(headerLogin)).backgroundColor, "rgb(25, 21, 15)");
          if (path.includes("/cliente")) {
            await fill(page, "fullName", "Pessoa Sintética");
            assert.equal(await headerLogin.getAttribute("href"), "/login?retorno=carrinho");
          } else {
            assert.equal(await headerLogin.getAttribute("href"), "/login");
            await fill(page, "companyName", "Empresa Sintética");
            await fill(page, "cnpj", "00000000000000");
            await form.getByRole("checkbox").first().check();
            await fill(page, "phone", "00000000000");
            await fill(page, "zipCode", "00000000");
            await fill(page, "number", "1");
            await page.waitForFunction(() => globalThis.document.querySelector('input[name="city"]').value === "Cidade Sintética");
          }
        }

        await submit.focus();
        await page.keyboard.press("Shift+Tab");
        await page.keyboard.press("Tab");
        assert.equal(await submit.evaluate(node => node === globalThis.document.activeElement), true);
        await page.keyboard.press("Enter");
        const sending = form.getByRole("button", { name: pending, exact: true });
        await sending.waitFor();
        assert.ok(await sending.isDisabled());
        assert.equal((await style(sending)).backgroundImage, "none");
        await page.waitForFunction(() => globalThis.getComputedStyle(globalThis.document.querySelector("form button[type=submit]")).opacity === "0.6");
        const payload = await requestReached.promise;
        assert.equal(payload.email, email);
        respond.resolve();
        await form.getByText("Informe um e-mail válido.", { exact: true }).waitFor();
        assert.ok(await submit.isEnabled());
        assert.equal(new URL(page.url()).pathname, path.split("?")[0]);
      } finally {
        respond.resolve();
      }
    });
  });
}
