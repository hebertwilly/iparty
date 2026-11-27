import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtemp, rmdir, unlink, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { digest, toolsDirectory } from "../scripts/seed-tcc5-integrity.mjs";

const script = "scripts/seed-tcc5-published.mjs";
const target = ["--project", "iparty-2c098", "--database", "(default)"];
const run = (...args) => spawnSync(process.execPath, [script, ...args], { encoding: "utf8", timeout: 20000 });

test("prévia offline tem os IDs esperados e diferencia os perfis de música", () => {
  const result = run("--preview", ...target);
  assert.equal(result.status, 0, result.stderr);
  const { sha256, ...plan } = JSON.parse(result.stdout);
  assert.equal(sha256, digest(plan));
  assert.equal(plan.status, "draft");
  assert.equal(plan.accounts.length, 16);
  assert.equal(plan.documents.length, 138);
  assert.equal(plan.images.length, 19);
  assert.ok(plan.images.every(image => image.secureUrl === null));
  assert.doesNotMatch(result.stdout, /localhost|127\.0\.0\.1/);
  const company = name => plan.documents.find(entry => entry.fields.companyName === name).fields;
  assert.match(company("DJ Vibe Eventos").logoUrl, /perfil-musica\.jpg$/);
  assert.match(company("Harmonia Musical").logoUrl, /foto-banda\.jpg$/);
  assert.equal(run("--preview", "--project", "outro-projeto", "--database", "(default)").status, 1);
  assert.equal(run("--preview", "--project", "iparty-2c098", "--database", "outro-banco").status, 1);
  const rejected = run("--preflight", ...target, "--confirm-project", "iparty-2c098", "--reviewed-preview", sha256);
  assert.equal(rejected.status, 1);
  assert.match(rejected.stderr, /manifesto HTTPS/);
  assert.match(run("--apply", ...target).stderr, /pré-verificação revisada/);
});

test("manifesto Cloudinary validado offline e rotas remotas bloqueadas sem autorização", async () => {
  const draft = JSON.parse(run("--preview", ...target).stdout);
  const dir = await mkdtemp(resolve(toolsDirectory, "tcc5-offline-test-"));
  const manifestPath = resolve(dir, "cloudinary.json");
  try {
    const manifest = { folder: draft.folder, cloudName: "tcc5-offline-fixture", assets: draft.images.map((image, index) => ({
      id: image.id, publicId: image.publicId, sha256: image.sha256, assetId: String(index + 1).padStart(32, "0"),
      secureUrl: "https://res.cloudinary.com/tcc5-offline-fixture/image/upload/v123/" + image.publicId + ".jpg",
    })) };
    await writeFile(manifestPath, JSON.stringify(manifest), "utf8");
    const manifestArg = ["--cloudinary-manifest", manifestPath];
    const prepared = run("--preview", ...target, ...manifestArg);
    assert.equal(prepared.status, 0, prepared.stderr);
    const plan = JSON.parse(prepared.stdout);
    assert.equal(plan.status, "ready-for-preflight");
    assert.notEqual(plan.sha256, draft.sha256);
    assert.doesNotMatch(prepared.stdout, /tcc5\.invalid/);

    const blocked = run("--preflight", ...target, ...manifestArg, "--confirm-project", "iparty-2c098",
      "--reviewed-preview", plan.sha256, "--authorization-file", manifestPath);
    assert.equal(blocked.status, 1);
    assert.match(blocked.stderr, /Autorização não corresponde|Ambiente misto|Projeto de ambiente incompatível/);
    manifest.assets[0].secureUrl = "http://127.0.0.1/foto.jpg";
    await writeFile(manifestPath, JSON.stringify(manifest), "utf8");
    const wrongUrl = run("--preview", ...target, ...manifestArg);
    assert.equal(wrongUrl.status, 1);
    assert.match(wrongUrl.stderr, /URL de entrega inválidos/);
  } finally {
    await unlink(manifestPath);
    await rmdir(dir);
  }
});
