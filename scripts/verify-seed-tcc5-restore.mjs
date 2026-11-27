import { readdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { initializeApp, deleteApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { createSeedPlan, seedId } from "./seed-tcc5-data.mjs";
import { checkDocument, digest, readPreparedMedia, sha256, timestampKey, toolsDirectory } from "./seed-tcc5-integrity.mjs";

const sourceProject = "demo-iparty-rules";
const restoreProject = "demo-iparty-tcc5-restore";
const exportDirectory = resolve(toolsDirectory, seedId + "-emulator");
const baselinePath = resolve(toolsDirectory, seedId + "-source-digests.json");

async function hashTree(dir, prefix = "") {
  const entries = await readdir(resolve(dir, prefix), { withFileTypes: true });
  const results = await Promise.all(entries.map(async entry => {
    const relativePath = prefix + entry.name;
    if (entry.isDirectory()) return hashTree(dir, relativePath + "/");
    if (!entry.isFile()) throw new Error("Exportação contém entrada fora do formato esperado.");
    return [{ path: relativePath, sha256: sha256(await readFile(resolve(dir, relativePath))) }];
  }));
  return results.flat().sort((a, b) => a.path.localeCompare(b.path));
}

async function digestRestored() {
  const capture = process.argv.length === 3 && process.argv[2] === "--capture-source";
  if (!capture && process.argv.length !== 2) throw new Error("Use sem argumentos para restaurado ou --capture-source para a origem local.");
  const project = capture ? sourceProject : restoreProject;
  const { firestore, auth: authPort, hub: hubPort } = capture
    ? { firestore: 8080, auth: 9099, hub: 4400 }
    : { firestore: 8180, auth: 9199, hub: 4411 };
  for (const [key, value] of Object.entries({
    FIRESTORE_EMULATOR_HOST: "127.0.0.1:" + firestore, FIREBASE_AUTH_EMULATOR_HOST: "127.0.0.1:" + authPort,
  })) {
    if (process.env[key] !== undefined && process.env[key] !== value) throw new Error("Host inesperado: " + key);
    process.env[key] = value;
  }
  const hub = await fetch("http://127.0.0.1:" + hubPort + "/emulators", { redirect: "error", signal: AbortSignal.timeout(5000) });
  const status = await hub.json();
  if (!hub.ok || status.firestore?.port !== firestore || status.auth?.port !== authPort) throw new Error("Emuladores locais não confirmados.");
  const before = await hashTree(exportDirectory);
  const assets = new Map((await readPreparedMedia()).map(asset => [asset.id, asset]));
  const referenced = new Set();
  const plan = createSeedPlan(id => {
    if (!assets.has(id)) throw new Error("Mídia referenciada sem arquivo: " + id);
    referenced.add(id);
    return "http://127.0.0.1:4175/seed-assets/" + id + ".jpg";
  });
  if (referenced.size !== assets.size) throw new Error("Nem todos os arquivos do manifesto são utilizados.");

  const receipts = (await readFile(resolve(toolsDirectory, seedId + "-receipts.ndjson"), "utf8"))
    .trim().split(/\r?\n/).map(JSON.parse).filter(entry => entry.project === sourceProject && entry.seed === seedId);
  const documentTimes = new Map(receipts.filter(entry => entry.kind === "firestore").map(entry =>
    [entry.path, [entry.seconds, entry.nanoseconds]]));
  const authTimes = new Map(receipts.filter(entry => entry.kind === "auth").map(entry => [entry.uid, entry.createdAt]));
  const originalAuth = JSON.parse(await readFile(resolve(exportDirectory, "auth_export/accounts.json"), "utf8"));
  const authByUid = new Map(originalAuth.users.map(user => [user.localId, user]));
  if (authByUid.size !== plan.accounts.length) throw new Error("Inventário Auth da exportação diverge da massa.");

  const app = initializeApp({ projectId: project });
  const auth = getAuth(app);
  const db = getFirestore(app);
  try {
    const [snapshots, actualAccounts] = await Promise.all([
      db.getAll(...plan.documents.map(entry => db.doc(entry.path))),
      auth.listUsers(1000),
    ]);
    if (actualAccounts.pageToken || actualAccounts.users.length !== plan.accounts.length) throw new Error("Contagem Auth restaurada divergente.");
    const known = new Map(actualAccounts.users.map(user => [user.uid, user]));
    const accounts = plan.accounts.map(expected => {
      const user = known.get(expected.uid);
      const exported = authByUid.get(expected.uid);
      if (!user || !exported || user.disabled || user.email !== expected.email || user.displayName !== expected.displayName ||
        exported.email !== expected.email || exported.displayName !== expected.displayName ||
        user.metadata.creationTime !== authTimes.get(expected.uid) ||
        Date.parse(user.metadata.creationTime) !== Math.floor(Number(exported.createdAt) / 1000) * 1000) {
        throw new Error("Conta restaurada diverge da exportação ou dos recibos: " + expected.uid);
      }
      return { ...expected, createdAt: user.metadata.creationTime };
    });
    const restored = snapshots.map((snapshot, index) => {
      const doc = checkDocument(snapshot, plan.documents[index]);
      const recorded = documentTimes.get(doc.path);
      if (!recorded || capture && digest(timestampKey(snapshot.createTime)) !== digest(recorded)) {
        throw new Error("Documento ausente dos recibos ou data de criação da origem divergente: " + doc.path);
      }
      return doc;
    });
    const rootCollections = await db.listCollections();
    const topLevel = plan.documents.filter(entry => entry.path.split("/").length === 2);
    const rootDocs = (await Promise.all(rootCollections.map(collection => collection.listDocuments()))).flat();
    if (digest(rootDocs.map(ref => ref.path).sort()) !== digest(topLevel.map(entry => entry.path).sort())) {
      throw new Error("O banco restaurado possui documentos raiz inesperados ou ausentes.");
    }
    const privateOwners = rootDocs.filter(ref => ["companies", "products"].includes(ref.parent.id));
    const privateCollections = (await Promise.all(privateOwners.map(ref => ref.listCollections()))).flat();
    const privateDocs = (await Promise.all(privateCollections.map(collection => collection.listDocuments()))).flat();
    const privatePaths = plan.documents.filter(entry => entry.path.split("/").length === 4).map(entry => entry.path);
    if (digest(privateDocs.map(ref => ref.path).sort()) !== digest(privatePaths.sort())) {
      throw new Error("Subcoleções restauradas divergem do manifesto.");
    }
    const after = await hashTree(exportDirectory);
    if (digest(before) !== digest(after)) throw new Error("Arquivos da exportação foram alterados durante a verificação.");
    const report = {
      project, accounts: accounts.length, documents: restored.length, imageReferences: referenced.size,
      documentsSha256: digest(restored), accountsSha256: digest(accounts),
      exportSha256: digest(before), files: before,
    };
    if (capture) {
      await writeFile(baselinePath, JSON.stringify(report, null, 2) + "\n", { flag: "wx", mode: 0o600 });
    } else {
      const source = JSON.parse(await readFile(baselinePath, "utf8"));
      if (digest(source) !== digest({ ...report, project: sourceProject })) {
        throw new Error("Hashes restaurados, exportação ou contagens divergem da origem.");
      }
      report.comparedWith = sourceProject;
      report.verified = true;
    }
    console.log(JSON.stringify(report, null, 2));
  } finally {
    await db.terminate();
    await deleteApp(app);
  }
}

digestRestored().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
