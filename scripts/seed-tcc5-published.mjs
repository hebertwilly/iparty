import { appendFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { parseArgs } from "node:util";
import { applicationDefault, deleteApp, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { FieldValue, getFirestore } from "firebase-admin/firestore";
import { companyUid, createSeedPlan, seedId } from "./seed-tcc5-data.mjs";
import { checkDocument, digest, readPreparedMedia, sha256, timestampKey, toolsDirectory } from "./seed-tcc5-integrity.mjs";

const project = "iparty-2c098";
const database = "(default)";
const folder = "iparty/" + seedId;
const maxAge = 30 * 60 * 1000;
const receiptPath = resolve(toolsDirectory, seedId + "-published-receipt.ndjson");
const modes = ["preview", "preflight", "apply", "cleanup-preview"];
async function readJson(path) {
  const bytes = await readFile(path);
  const encoding = bytes[0] === 0xff && bytes[1] === 0xfe ? "utf16le" : "utf8";
  return JSON.parse(bytes.toString(encoding).replace(/^\uFEFF/, ""));
}

async function preview(manifestPath) {
  const assets = await readPreparedMedia();
  const manifest = manifestPath ? await readJson(manifestPath) : null;
  if (manifestPath && (!manifest || !Array.isArray(manifest.assets) ||
    manifest.folder !== folder || !/^[a-z0-9_-]+$/.test(manifest.cloudName ?? "") ||
    manifest.assets.length !== assets.length || new Set(manifest.assets.map(asset => asset.id)).size !== assets.length)) {
    throw new Error("Manifesto Cloudinary incompatível com a pasta e a mídia do TCC.");
  }
  const records = new Map(manifest?.assets.map(entry => [entry.id, entry]));
  const images = assets.map(asset => {
    const publicId = folder + "/" + asset.id;
    if (!manifest) return { ...asset, publicId, secureUrl: null };
    const uploaded = records.get(asset.id);
    const url = new URL(uploaded?.secureUrl ?? "https://invalid.example");
    const cleanPath = url.pathname.replace(/\/v[0-9]+(?=\/)/, "");
    if (!uploaded || uploaded.publicId !== publicId || uploaded.sha256 !== asset.sha256 ||
      typeof uploaded.assetId !== "string" || !/^[a-f0-9]{32}$/i.test(uploaded.assetId) ||
      url.origin !== "https://res.cloudinary.com" || url.username || url.password || url.search || url.hash ||
      cleanPath !== "/" + manifest.cloudName + "/image/upload/" + publicId + ".jpg") {
      throw new Error("Identidade, hash ou URL de entrega inválidos: " + asset.id);
    }
    return { ...asset, publicId, secureUrl: url.href, assetId: uploaded.assetId };
  });
  if (manifest && new Set(images.map(image => image.assetId)).size !== images.length) throw new Error("Asset IDs Cloudinary duplicados.");
  const urls = new Map(images.map(image => [image.id, image.secureUrl ?? "https://tcc5.invalid/" + image.output]));
  const plan = createSeedPlan(id => {
    if (!urls.has(id)) throw new Error("Imagem sem manifesto: " + id);
    return urls.get(id);
  });
  // Preserve the verified emulator snapshot. The published plan reuses the band photo as Harmonia's portrait.
  const harmonia = plan.documents.find(entry => entry.path === "companies/" + companyUid("harmonia"));
  harmonia.fields.logoUrl = urls.get("foto-banda");
  const references = new Set();
  const coverIds = new Map(images.map(image => [urls.get(image.id), image]));
  for (const document of plan.documents) {
    const { logoUrl, coverImageUrl, gallery, media } = document.fields;
    if (logoUrl) {
      if (!coverImageUrl || !gallery?.length || !(coverIds.get(coverImageUrl).width > coverIds.get(coverImageUrl).height)) {
        throw new Error("Empresa sem logo, capa horizontal ou galeria: " + document.path);
      }
      [logoUrl, coverImageUrl, ...gallery].forEach(url => references.add(url));
    }
    if (media) {
      if (!media.images.length) throw new Error("Produto sem imagem: " + document.path);
      media.images.forEach(url => references.add(url));
    }
  }
  if (references.size !== images.length) throw new Error("Mídia usada diverge do manifesto.");
  const result = { seed: seedId, project, database, status: manifest ? "ready-for-preflight" : "draft",
    folder, images, ...plan };
  return { ...result, sha256: digest(result) };
}

function confirmDestination(options) {
  if (options.project !== project || options.database !== database) {
    throw new Error("Informe --project " + project + " e --database '(default)'.");
  }
}

async function authorize(mode, options, plan, reviewedPreflight) {
  if (options["confirm-project"] !== project ||
    plan.status !== "ready-for-preflight" || options["reviewed-preview"] !== plan.sha256 ||
    !options["authorization-file"]) {
    throw new Error("Operação remota exige confirmação do projeto, manifesto HTTPS, hash revisado e autorização.");
  }
  for (const name of ["FIRESTORE_EMULATOR_HOST", "FIREBASE_AUTH_EMULATOR_HOST"]) {
    if (process.env[name] !== undefined) throw new Error("Ambiente misto: " + name);
  }
  for (const name of ["GCLOUD_PROJECT", "GOOGLE_CLOUD_PROJECT"]) {
    if (process.env[name] !== undefined && process.env[name] !== project) throw new Error("Projeto de ambiente incompatível: " + name);
  }
  const authorization = await readJson(options["authorization-file"]);
  const requested = { operation: mode, project, database, seed: seedId, previewSha256: plan.sha256,
    ...(reviewedPreflight ? { preflightSha256: reviewedPreflight } : {}) };
  if (digest(authorization) !== digest(requested)) throw new Error("Autorização não corresponde à operação, ao destino e aos hashes.");
}

async function verifyCdn(images) {
  await Promise.all(images.map(async image => {
    const response = await fetch(image.secureUrl, { redirect: "error", signal: AbortSignal.timeout(15000) });
    if (!response.ok || response.headers.get("content-type")?.split(";")[0] !== "image/jpeg") {
      throw new Error("JPEG HTTPS não acessível publicamente: " + image.id);
    }
    const reader = response.body.getReader();
    const chunks = [];
    let size = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > image.bytes) {
        await reader.cancel();
        throw new Error("Tamanho Cloudinary divergente: " + image.id);
      }
      chunks.push(value);
    }
    if (size !== image.bytes || sha256(Buffer.concat(chunks)) !== image.sha256) throw new Error("Hash Cloudinary divergente: " + image.id);
  }));
}

async function findConflicts(auth, db, plan) {
  const slugs = plan.documents.filter(entry => entry.fields.slug).map(entry => entry.fields.slug);
  const [authResult, documents, slugResult] = await Promise.all([
    auth.getUsers(plan.accounts.flatMap(({ uid, email }) => [{ uid }, { email }])),
    db.getAll(...plan.documents.map(entry => db.doc(entry.path)), { fieldMask: ["catalogVersion"] }),
    db.collection("companies").where("slug", "in", slugs).select("slug").get(),
  ]);
  const usedUids = new Set(authResult.users.map(user => user.uid));
  const usedEmails = new Set(authResult.users.map(user => user.email));
  return {
    accounts: plan.accounts.filter(({ uid, email }) => usedUids.has(uid) || usedEmails.has(email)).map(({ uid }) => uid),
    documents: documents.filter(doc => doc.exists).map(doc => doc.ref.path),
    slugs: [...new Set(slugResult.docs.map(doc => doc.get("slug")))].sort(),
  };
}

function vacant(conflicts) {
  return Object.values(conflicts).every(entries => entries.length === 0);
}

async function checkRecentPreflight(options, plan) {
  if (!options["preflight-file"] || !options["reviewed-preflight"]) throw new Error("A aplicação exige pré-verificação revisada.");
  const report = await readJson(options["preflight-file"]);
  const { sha256, ...body } = report;
  const age = Date.now() - Date.parse(body.checkedAt);
  if (sha256 !== options["reviewed-preflight"] || sha256 !== digest(body) ||
    body.project !== project || body.database !== database || body.seed !== seedId || body.previewSha256 !== plan.sha256 ||
    !(age >= 0 && age <= maxAge) || !body.ready || !vacant(body.conflicts)) {
    throw new Error("Pré-verificação inválida, expirada ou com conflitos.");
  }
  return sha256;
}

async function passwordsFrom(path, accounts) {
  if (!path) throw new Error("Informe um arquivo local protegido de senhas sintéticas.");
  const passwords = await readJson(path);
  const values = accounts.map(({ uid }) => passwords[uid]);
  if (Object.keys(passwords).length !== accounts.length || new Set(values).size !== accounts.length ||
    values.some(password => typeof password !== "string" || password.length < 16)) {
    throw new Error("Cada conta sintética exige uma senha exclusiva de pelo menos 16 caracteres.");
  }
  return passwords;
}

async function apply(auth, db, plan, passwords, preflightSha256) {
  if (!vacant(await findConflicts(auth, db, plan))) throw new Error("Conflito detectado na segunda conferência. Nenhuma criação iniciada.");
  await mkdir(toolsDirectory, { recursive: true });
  const header = { kind: "start", project, database, seed: seedId, previewSha256: plan.sha256, preflightSha256,
    startedAt: new Date().toISOString() };
  await writeFile(receiptPath, JSON.stringify(header) + "\n", { flag: "wx", mode: 0o600 });
  const append = (...entries) => appendFile(receiptPath, entries.map(entry => JSON.stringify(entry)).join("\n") + "\n");
  for (const account of plan.accounts) {
    await append({ kind: "auth-intent", uid: account.uid });
    const created = await auth.createUser({ ...account, password: passwords[account.uid] });
    await append({ kind: "auth-created", uid: created.uid, createdAt: created.metadata.creationTime });
  }
  const batch = db.batch();
  const paths = plan.documents.map(document => document.path);
  for (const { path, fields, timestamps } of plan.documents) {
    batch.create(db.doc(path), { ...fields, ...Object.fromEntries(timestamps.map(field => [field, FieldValue.serverTimestamp()])) });
  }
  await append({ kind: "firestore-intent", paths });
  const written = await batch.commit();
  await append(...written.map(({ writeTime }, index) => ({ kind: "firestore-created", path: paths[index], writeTime: timestampKey(writeTime) })));
  const snapshots = await db.getAll(...paths.map(path => db.doc(path)));
  snapshots.forEach((snapshot, index) => checkDocument(snapshot, plan.documents[index]));
  const accounts = await auth.getUsers(plan.accounts.map(({ uid }) => ({ uid })));
  if (accounts.users.length !== plan.accounts.length || accounts.users.some(user => !matchingAccount(user, plan))) {
    throw new Error("Conferência Auth pós-gravação divergente. Preserve o recibo.");
  }
  await append({ kind: "verified", accounts: accounts.users.length, documents: snapshots.length });
  console.log(JSON.stringify({ accounts: accounts.users.length, documents: snapshots.length, receiptPath }, null, 2));
}

function matchingAccount(user, plan) {
  const expected = plan.accounts.find(account => account.uid === user.uid);
  return expected && !user.disabled && user.email === expected.email && user.displayName === expected.displayName;
}

async function cleanupPreview(auth, db, plan) {
  const [header, ...entries] = (await readFile(receiptPath, "utf8")).trim().split(/\r?\n/).map(JSON.parse);
  if (header?.kind !== "start" || header.project !== project || header.database !== database ||
    header.seed !== seedId || header.previewSha256 !== plan.sha256) throw new Error("Recibo incompatível com o plano.");
  const documentEntries = entries.filter(entry => entry.kind === "firestore-created");
  const accountEntries = entries.filter(entry => entry.kind === "auth-created");
  const paths = new Set(documentEntries.map(entry => entry.path));
  const uids = new Set(accountEntries.map(entry => entry.uid));
  if (paths.size !== documentEntries.length || uids.size !== accountEntries.length ||
    entries.some(entry => entry.kind === "auth-intent" && !uids.has(entry.uid) ||
      entry.kind === "firestore-intent" && entry.paths.some(path => !paths.has(path)))) {
    throw new Error("Recibo incompleto ou duplicado. Reconcilie operações incertas antes da limpeza.");
  }
  const plannedDocs = new Map(plan.documents.map(document => [document.path, document]));
  const plannedUids = new Set(plan.accounts.map(account => account.uid));
  if ([...paths].some(path => !plannedDocs.has(path)) || [...uids].some(uid => !plannedUids.has(uid))) {
    throw new Error("O recibo referencia recursos fora do manifesto.");
  }
  const snapshots = paths.size ? await db.getAll(...[...paths].map(path => db.doc(path))) : [];
  const unrecorded = [...plannedDocs.keys()].filter(path => !paths.has(path));
  if (unrecorded.length && (await db.getAll(...unrecorded.map(path => db.doc(path)), { fieldMask: ["catalogVersion"] }))
    .some(snapshot => snapshot.exists)) {
    throw new Error("Há caminhos do manifesto preenchidos fora do recibo. Interrompa a limpeza.");
  }
  const accounts = uids.size ? await auth.getUsers([...uids].map(uid => ({ uid }))) : { users: [] };
  const byUid = new Map(accounts.users.map(user => [user.uid, user]));
  for (const { uid, createdAt } of accountEntries) {
    const user = byUid.get(uid);
    if (!user || !matchingAccount(user, plan) || createdAt !== user.metadata.creationTime) throw new Error("Conta mudou ou está ausente: " + uid);
  }
  for (const [index, snapshot] of snapshots.entries()) {
    const { path, writeTime } = documentEntries[index];
    checkDocument(snapshot, plannedDocs.get(path));
    if (digest(timestampKey(snapshot.createTime)) !== digest(writeTime) || digest(timestampKey(snapshot.updateTime)) !== digest(writeTime)) {
      throw new Error("Documento alterado após a criação: " + path);
    }
    const collections = await snapshot.ref.listCollections();
    const children = (await Promise.all(collections.map(coll => coll.listDocuments()))).flat();
    if (children.some(ref => !paths.has(ref.path))) throw new Error("Vínculo privado fora do recibo: " + path);
  }
  const companyIds = [...paths].filter(path => /^companies\/[^/]+$/.test(path)).map(path => path.split("/")[1]);
  const ids = [...new Set([...uids, ...companyIds])];
  const queries = [
    ...["products", "reviews", "favorites"].map(collection => [collection, "companyId", companyIds]),
    ...["reviews", "favorites"].map(collection => [collection, "uid", ids]),
  ];
  const backlinks = await Promise.all(queries.filter(([, , values]) => values.length).map(([collection, field, values]) =>
    db.collection(collection).where(field, "in", values).select().get()));
  if (backlinks.some(result => result.docs.some(doc => !paths.has(doc.ref.path)))) throw new Error("Há vínculos públicos fora do recibo. Interrompa a limpeza.");
  console.log(JSON.stringify({ dryRun: true, project, database, byDocument: [...paths].sort(), byAccount: [...uids].sort(),
    images: plan.images.map(({ id, assetId, publicId }) => ({ id, assetId, publicId })),
  }, null, 2));
}

async function main() {
  const stringOptions = ["project", "database", "confirm-project", "cloudinary-manifest", "authorization-file",
    "reviewed-preview", "preflight-file", "reviewed-preflight", "passwords-file"];
  const { values: options } = parseArgs({ options: {
    ...Object.fromEntries(modes.map(mode => [mode, { type: "boolean" }])),
    ...Object.fromEntries(stringOptions.map(name => [name, { type: "string" }])),
  } });
  const selected = modes.filter(mode => options[mode]);
  if (selected.length !== 1) throw new Error("Selecione exatamente um modo.");
  confirmDestination(options);
  const [mode] = selected;
  const plan = await preview(options["cloudinary-manifest"]);
  if (mode === "preview") {
    console.log(JSON.stringify(plan, null, 2));
    return;
  }
  const preflightSha256 = mode === "apply" ? await checkRecentPreflight(options, plan) : undefined;
  await authorize(mode, options, plan, preflightSha256);
  const passwords = mode === "apply" ? await passwordsFrom(options["passwords-file"], plan.accounts) : undefined;
  if (mode !== "cleanup-preview") await verifyCdn(plan.images);
  const app = initializeApp({ projectId: project, credential: applicationDefault() });
  const auth = getAuth(app);
  const db = getFirestore(app);
  try {
    if (mode === "preflight") {
      const conflicts = await findConflicts(auth, db, plan);
      const report = { project, database, seed: seedId, previewSha256: plan.sha256, checkedAt: new Date().toISOString(),
        conflicts, ready: vacant(conflicts) };
      console.log(JSON.stringify({ ...report, sha256: digest(report) }, null, 2));
      if (!report.ready) process.exitCode = 2;
    } else if (mode === "apply") {
      await apply(auth, db, plan, passwords, preflightSha256);
    } else {
      await cleanupPreview(auth, db, plan);
    }
  } finally {
    await db.terminate();
    await deleteApp(app);
  }
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
