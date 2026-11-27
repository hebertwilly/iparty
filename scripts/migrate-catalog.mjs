import { parseArgs } from "node:util";
import { initializeApp, deleteApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { applyCatalogMigration, planCatalogMigration } from "./catalog-migration.js";

const { values } = parseArgs({ options: {
  project: { type: "string" }, apply: { type: "boolean" }, "confirm-project": { type: "string" },
} });
const projectId = values.project;
const emulator = process.env.FIRESTORE_EMULATOR_HOST;
if (!projectId || (emulator ? emulator !== "127.0.0.1:8080" || !projectId.startsWith("demo-") : projectId !== "iparty-2c098")) {
  throw new Error("Informe --project. O destino deve ser o emulador local (demo-*) ou o projeto IParty.");
}
if (values.apply && values["confirm-project"] !== projectId) {
  throw new Error("Para gravar, informe --apply --confirm-project com o ID do projeto exato.");
}
const app = initializeApp({ projectId });
try {
  const db = getFirestore(app);
  const changes = await planCatalogMigration(db);
  if (values.apply) await applyCatalogMigration(db, changes);
  console.log(JSON.stringify({
    projectId, mode: values.apply ? "apply" : "dry-run",
    companies: changes.filter(({ source }) => source.ref.parent.id === "companies").length,
    products: changes.filter(({ source }) => source.ref.parent.id === "products").length,
  }));
} finally {
  await deleteApp(app);
}
