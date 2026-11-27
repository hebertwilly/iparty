import { initializeApp, deleteApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { readBackup } from "./backup.js";
import { prepareCompany, prepareProduct } from "./catalog-migration.js";

const [, , directory, projectId] = process.argv;
if (!directory || !projectId) throw new Error("Uso: node scripts/validate-production-snapshot.mjs <diretório> <projeto>");
const app = initializeApp({ projectId });
try {
  const { collections } = await readBackup(directory, projectId, getFirestore(app));
  const companies = new Map((collections.companies || []).map(({ id, data }) => [
    id, prepareCompany(id, data, collections[`companies/${id}/private`]?.find(doc => doc.id === "profile")?.data),
  ]));
  const slugs = new Set([...companies.values()].map(company => company.publicData.slug));
  if (slugs.size !== companies.size) throw new Error("Slugs duplicados.");
  for (const { id, data } of collections.products || []) {
    if (!companies.has(data.companyId)) throw new Error("Produto sem empresa: " + id);
    prepareProduct(id, data, collections[`products/${id}/private`]?.find(doc => doc.id === "details")?.data);
  }
  console.log(JSON.stringify({ companies: companies.size, products: collections.products?.length || 0, mode: "offline" }));
} finally {
  await deleteApp(app);
}
