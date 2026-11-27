import test from "node:test";
import assert from "node:assert/strict";
import { initializeApp, deleteApp } from "firebase-admin/app";
import { getFirestore, Timestamp } from "firebase-admin/firestore";
import { applyCatalogMigration, planCatalogMigration } from "../scripts/catalog-migration.js";

if (process.env.FIRESTORE_EMULATOR_HOST !== "127.0.0.1:8080") throw new Error("Somente emulador local.");

test("migração local conserva IDs, campos privados e mídias e pode ser retomada", { timeout: 60000 }, async () => {
  const app = initializeApp({ projectId: "demo-catalog-" + Date.now() });
  const db = getFirestore(app);
  const company = db.doc("companies/co");
  const product = db.doc("products/p");
  const timestamp = Timestamp.fromMillis(1790000000000);
  const location = { city: "Curitiba", state: "PR", street: "Rua privada", number: "10" };
  const image = { url: "https://example.test/photo.png", publicId: "asset-original" };
  try {
    await db.doc("users/co").set({ role: "company" });
    await company.set({
      ownerId: "co", uid: "co", companyName: "Empresa de festas", categories: ["buffet"], address: location,
      cnpj: "12345678901234", email: "co@example.test", phone: "4133333333", whatsapp: "(41) 99999-9999",
      logoUrl: image, gallery: [image], metrics: { profileViews: 7 }, isActive: true, createdAt: timestamp, updatedAt: timestamp,
    });
    await product.set({
      companyId: "co", title: "Serviço de buffet", description: "Serviço para festas e eventos", categories: ["buffet"],
      pricing: { showPrice: false, value: 100, label: "por evento" },
      pricingNotes: "Margem administrativa", availability: { requiresBookingDate: true, unavailableDates: ["2026-12-01"] },
      media: { images: [image], videos: [] }, isActive: true, createdAt: timestamp, updatedAt: timestamp,
    });
    await db.doc("users/co2").set({ role: "company" });
    const second = db.doc("companies/co2");
    await company.update({ slug: "slug-legado" });
    await second.set({ ...(await company.get()).data(), uid: "co2", ownerId: "co2" });
    await assert.rejects(planCatalogMigration(db), /slug duplicado/);
    await second.delete();
    await company.update({ slug: "" });
    await product.update({ companyId: "missing" });
    await assert.rejects(planCatalogMigration(db), /empresa ausente/);
    assert.equal((await company.get()).get("catalogVersion"), undefined);
    await product.update({ companyId: "co" });
    const plan = await planCatalogMigration(db);
    assert.equal(plan.length, 2);
    assert.equal((await product.get()).get("pricingNotes"), "Margem administrativa");
    await company.update({ description: "Alterada após o inventário" });
    await assert.rejects(applyCatalogMigration(db, plan), /alteração após o inventário/);
    await applyCatalogMigration(db, await planCatalogMigration(db));
    const publicCompany = (await company.get()).data();
    const publicProduct = (await product.get()).data();
    const profile = (await company.collection("private").doc("profile").get()).data();
    const details = (await product.collection("private").doc("details").get()).data();
    assert.equal(publicCompany.slug, "empresa~co");
    assert.deepEqual(publicCompany.address, { city: "Curitiba", state: "PR" });
    assert.deepEqual(publicCompany.gallery, [image.url]);
    assert.equal(publicCompany.cnpj, undefined);
    assert.equal(profile.address.street, location.street);
    assert.equal(profile.metrics.profileViews, 7);
    assert.equal(publicProduct.companyId, "co");
    assert.deepEqual(publicProduct.pricing, { showPrice: false, value: null, label: "" });
    assert.equal(publicProduct.pricingNotes, undefined);
    assert.equal(details.availability.unavailableDates[0], "2026-12-01");
    assert.equal(details.legacy.media.images[0].publicId, image.publicId);
    assert.deepEqual(await planCatalogMigration(db), []);
  } finally {
    await deleteApp(app);
  }
});
