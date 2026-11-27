import { createHash } from "node:crypto";
import { createReadStream } from "node:fs";
import { appendFile, mkdir, readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { dirname, resolve } from "node:path";
import { isDeepStrictEqual, parseArgs } from "node:util";
import { fileURLToPath } from "node:url";
import { initializeApp, deleteApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { FieldValue, getFirestore, Timestamp } from "firebase-admin/firestore";
import { companies, createSeedPlan, media, seedId } from "./seed-tcc5-data.mjs";

const project = "demo-iparty-rules";
const workspace = fileURLToPath(new URL("../", import.meta.url));
const localTools = resolve(workspace, ".tools");
const mediaDir = resolve(localTools, seedId + "-media");
const receipts = resolve(localTools, seedId + "-receipts.ndjson");
const mediaOrigin = "http://127.0.0.1:4175";
const files = new Map(media.map(({ id }) => ["/seed-assets/" + id + ".jpg", resolve(mediaDir, id + ".jpg")]));

function imageUrl(id) {
  const path = "/seed-assets/" + id + ".jpg";
  if (!files.has(path)) throw new Error("Imagem não consta no manifesto: " + id);
  return mediaOrigin + path;
}

async function inspectMedia() {
  const manifest = JSON.parse(await readFile(resolve(mediaDir, "manifest.json"), "utf8"));
  const byId = new Map(manifest.map(entry => [entry.id, entry]));
  if (manifest.length !== media.length || byId.size !== media.length) throw new Error("Inventário de mídia incompleto ou duplicado.");
  const covers = new Set(companies.map(company => "foto-" + company.cover));
  const sizes = await Promise.all(media.map(async ({ id, source, maxEdge }) => {
    const entry = byId.get(id);
    if (!entry || entry.source !== source || entry.output !== id + ".jpg" ||
      !Number.isInteger(entry.width) || !Number.isInteger(entry.height) ||
      Math.min(entry.width, entry.height) < 1 || Math.max(entry.width, entry.height) > maxEdge ||
      (covers.has(id) && entry.width <= entry.height)) {
      throw new Error("Manifesto ou dimensões inválidos para " + id + ".");
    }
    const bytes = await readFile(files.get("/seed-assets/" + entry.output));
    if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes.length > 5 * 1024 * 1024 ||
      bytes.length !== entry.bytes || createHash("sha256").update(bytes).digest("hex") !== entry.sha256) {
      throw new Error("Conteúdo da imagem preparada diverge do manifesto: " + id);
    }
    return bytes.length;
  }));
  return sizes.reduce((total, bytes) => total + bytes, 0);
}

async function serveMedia() {
  const bytes = await inspectMedia();
  const server = createServer((request, response) => {
    const file = files.get(request.url);
    if (!file || !["GET", "HEAD"].includes(request.method)) {
      response.writeHead(404).end();
      return;
    }
    if (request.method === "HEAD") {
      response.writeHead(200, { "Content-Type": "image/jpeg", "X-Content-Type-Options": "nosniff" }).end();
      return;
    }
    const stream = createReadStream(file);
    stream.on("open", () => {
      response.writeHead(200, { "Content-Type": "image/jpeg", "X-Content-Type-Options": "nosniff" });
      stream.pipe(response);
    });
    stream.on("error", () => {
      if (response.headersSent) response.destroy();
      else response.writeHead(404).end();
    });
    response.on("close", () => stream.destroy());
  });
  server.on("error", error => { process.exitCode = 1; console.error(error.message); });
  server.listen(4175, "127.0.0.1", () => console.log(JSON.stringify({ mediaOrigin, files: files.size, bytes })));
}

async function verifyEmulators(target) {
  if (target !== project) throw new Error("Este script só aceita --project " + project + ".");
  for (const [key, value] of Object.entries({
    FIREBASE_AUTH_EMULATOR_HOST: "127.0.0.1:9099",
    FIRESTORE_EMULATOR_HOST: "127.0.0.1:8080",
  })) {
    if (process.env[key] !== undefined && process.env[key] !== value) throw new Error("Host inesperado para " + key + ".");
    process.env[key] = value;
  }
  const response = await fetch("http://127.0.0.1:4400/emulators", { signal: AbortSignal.timeout(5000) });
  const ports = await response.json();
  if (!response.ok || ports.auth?.port !== 9099 || ports.firestore?.port !== 8080) {
    throw new Error("Inicie o Firebase Emulator Suite local conforme docs/validacao-local.md.");
  }
}

async function checkMediaResponses() {
  const responses = await Promise.all([...files.keys()].map(path => fetch(mediaOrigin + path, {
    method: "HEAD", redirect: "error", signal: AbortSignal.timeout(5000),
  })));
  if (responses.some(response => !response.ok || response.headers.get("content-type") !== "image/jpeg")) {
    throw new Error("Inicie o servidor de mídia com --serve-media e confira o manifesto.");
  }
}

function summarize(plan) {
  const counts = {};
  for (const { path } of plan.documents) {
    const [collection, , , subdocument] = path.split("/");
    const bucket = subdocument ? collection + "/private/" + subdocument : collection;
    counts[bucket] = (counts[bucket] ?? 0) + 1;
  }
  return { seed: seedId, project, accounts: plan.accounts.length, documents: plan.documents.length, counts, images: files.size };
}

async function inspectState(auth, db, plan) {
  const refs = plan.documents.map(({ path }) => db.doc(path));
  const [knownAccounts, snapshots, slugs] = await Promise.all([
    auth.getUsers(plan.accounts.flatMap(({ uid, email }) => [{ uid }, { email }])),
    db.getAll(...refs),
    db.collection("companies").where("slug", "in",
      plan.documents.filter(({ path }) => /^companies\/[^/]+$/.test(path)).map(({ fields }) => fields.slug)).get(),
  ]);
  const byUid = new Map(knownAccounts.users.map(user => [user.uid, user]));
  const byEmail = new Map(knownAccounts.users.map(user => [user.email, user.uid]));
  const missingAccounts = [];
  for (const expected of plan.accounts) {
    const user = byUid.get(expected.uid);
    const emailTaken = byEmail.has(expected.email) && byEmail.get(expected.email) !== expected.uid;
    const uidMismatch = user && (user.email !== expected.email || user.displayName !== expected.displayName || user.disabled);
    if (emailTaken || uidMismatch) {
      throw new Error("Conflito com conta existente: " + expected.uid);
    }
    if (!user) missingAccounts.push(expected);
  }
  const expectedSlugs = new Map(plan.documents.filter(({ fields }) => fields.slug).map(({ fields }) => [fields.slug, fields.uid]));
  if (slugs.docs.some(doc => expectedSlugs.get(doc.get("slug")) !== doc.id)) throw new Error("Slug já usado por outro documento.");

  const missingDocuments = [];
  snapshots.forEach((snapshot, index) => {
    const expected = plan.documents[index];
    if (!snapshot.exists) {
      missingDocuments.push(expected);
      return;
    }
    const data = snapshot.data();
    for (const field of expected.timestamps) {
      if (!(data[field] instanceof Timestamp)) throw new Error("Data inválida no documento existente: " + expected.path);
      delete data[field];
    }
    if (!isDeepStrictEqual(data, expected.fields)) throw new Error("Conflito com documento existente: " + expected.path);
  });
  return { missingAccounts, missingDocuments };
}

async function record(entries) {
  if (!entries.length) return;
  await mkdir(dirname(receipts), { recursive: true });
  await appendFile(receipts, entries.map(entry => JSON.stringify({ project, seed: seedId, ...entry })).join("\n") + "\n", { mode: 0o600 });
}

async function populate(mode, target) {
  await verifyEmulators(target);
  await inspectMedia();
  await checkMediaResponses();
  const password = process.env.IPARTY_SEED_PASSWORD;
  if (mode === "apply" && (!password || password.length < 12)) {
    throw new Error("Defina IPARTY_SEED_PASSWORD localmente com pelo menos 12 caracteres.");
  }
  const plan = createSeedPlan(imageUrl, password);
  const app = initializeApp({ projectId: project });
  const auth = getAuth(app);
  const db = getFirestore(app);
  try {
    const { missingAccounts, missingDocuments } = await inspectState(auth, db, plan);
    if (mode === "verify") {
      if (missingAccounts.length || missingDocuments.length) {
        throw new Error(`Massa incompleta: ${missingAccounts.length} contas e ${missingDocuments.length} documentos ausentes.`);
      }
    } else {
      for (const account of missingAccounts) {
        const user = await auth.createUser({ ...account, password });
        await record([{ kind: "auth", uid: user.uid, createdAt: user.metadata.creationTime }]);
      }
      if (missingDocuments.length) {
        const batch = db.batch();
        for (const { path, fields, timestamps } of missingDocuments) {
          batch.create(db.doc(path), {
            ...fields,
            ...Object.fromEntries(timestamps.map(field => [field, FieldValue.serverTimestamp()])),
          });
        }
        const writes = await batch.commit();
        await record(writes.map(({ writeTime }, index) => ({
          kind: "firestore", path: missingDocuments[index].path, seconds: writeTime.seconds, nanoseconds: writeTime.nanoseconds,
        })));
      }
      const checked = await inspectState(auth, db, plan);
      if (checked.missingAccounts.length || checked.missingDocuments.length) throw new Error("O povoamento foi gravado, mas a verificação encontrou pendências.");
    }
    console.log(JSON.stringify({
      ...summarize(plan), mode, accountsCreated: missingAccounts.length, documentsCreated: missingDocuments.length,
    }, null, 2));
  } finally {
    await db.terminate();
    await deleteApp(app);
  }
}

async function main() {
  const { values } = parseArgs({ options: {
    project: { type: "string" }, apply: { type: "boolean" }, verify: { type: "boolean" },
    "media-plan": { type: "boolean" }, "serve-media": { type: "boolean" },
  } });
  const modes = ["apply", "verify", "media-plan", "serve-media"].filter(mode => values[mode]);
  if (modes.length > 1) throw new Error("Selecione apenas um modo.");
  if (values.project !== undefined && values.project !== project) throw new Error("Projeto incompatível com o povoamento local.");
  if (values["media-plan"]) console.log(JSON.stringify(media, null, 2));
  else if (values["serve-media"]) await serveMedia();
  else if (values.apply || values.verify) await populate(modes[0], values.project);
  else {
    const plan = createSeedPlan(imageUrl);
    const prepared = await readFile(resolve(mediaDir, "manifest.json"), "utf8").then(JSON.parse).catch(error => {
      if (error.code === "ENOENT") return null;
      throw error;
    });
    console.log(JSON.stringify({ ...summarize(plan), preparedMedia: prepared }, null, 2));
  }
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
