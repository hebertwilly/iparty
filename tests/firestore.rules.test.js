import test from "node:test";
import { readFileSync } from "node:fs";
import { initializeTestEnvironment, assertFails, assertSucceeds } from "@firebase/rules-unit-testing";
import { collection, doc, getDoc, getDocs, query, serverTimestamp, setDoc, updateDoc, where, writeBatch } from "firebase/firestore";

const env = await initializeTestEnvironment({
  projectId: "demo-iparty-security",
  firestore: { host: "127.0.0.1", port: 8080, rules: readFileSync(new URL("../firestore.rules", import.meta.url), "utf8") },
});
test.before(() => env.clearFirestore());
test.after(() => env.cleanup());

const address = { city: "Curitiba", state: "PR" };
const companyRecord = uid => ({
  uid, ownerId: uid, catalogVersion: 1, companyName: "Festas na cidade",
  slug: "empresa~" + uid, whatsapp: "41999999999", categories: ["buffet"], address,
  description: "", instagram: "", website: "", logoUrl: "", coverImageUrl: "", gallery: [], isActive: true,
  createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
});
const productRecord = uid => ({
  companyId: uid, catalogVersion: 1, title: "Buffet para festa",
  description: "Buffet para diferentes eventos", categories: ["buffet"],
  pricing: { showPrice: false, value: null, label: "" },
  media: { images: ["https://example.test/buffet.png"], videos: [] },
  isActive: true, createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
});
const login = uid => env.authenticatedContext(uid, { email: uid + "@example.test" }).firestore();

function registerCompany(db, uid, changes = {}) {
  const batch = writeBatch(db);
  const email = uid + "@example.test";
  batch.set(doc(db, "users", uid), {
    uid, email, role: "company", displayName: "Empresa de teste", phone: "41999999999",
    createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
  });
  batch.set(doc(db, "companies", uid), { ...companyRecord(uid), ...changes });
  batch.set(doc(db, "companies", uid, "private", "profile"), {
    cnpj: "12345678901234", email, phone: "41999999999",
    address: { ...address, zipCode: "80010000", street: "Rua teste", number: "1", neighborhood: "Centro" },
    updatedAt: serverTimestamp(),
  });
  return batch.commit();
}

function registerProduct(db, id, uid, changes = {}) {
  const batch = writeBatch(db);
  batch.set(doc(db, "products", id), { ...productRecord(uid), ...changes });
  batch.set(doc(db, "products", id, "private", "details"), {
    pricingNotes: "Nota interna", pricingLabel: "por evento",
    availability: { requiresBookingDate: false, unavailableDates: [] }, updatedAt: serverTimestamp(),
  });
  return batch.commit();
}

test("cadastro empresarial atômico, sem elevação de cliente, falsificação ou colisão de slug", async () => {
  const owner = login("register");
  const other = login("parallel");
  const client = login("client");
  await assertFails(setDoc(doc(owner, "users/register"), {
    uid: "register", email: "register@example.test", role: "company", displayName: "Empresa de teste",
    phone: "41999999999", createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
  }));
  await assertFails(registerCompany(owner, "register", { ownerId: "parallel" }));
  await assertFails(registerCompany(owner, "register", { cnpj: "12345678901234" }));
  await assertSucceeds(Promise.all([registerCompany(owner, "register"), registerCompany(other, "parallel")]));
  await assertFails(registerCompany(client, "client", { slug: "empresa~register" }));
  await assertSucceeds(setDoc(doc(client, "users/client"), {
    uid: "client", email: "client@example.test", role: "client", fullName: "Cliente",
    createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
  }));
  await assertFails(registerCompany(client, "client"));
  await assertFails(updateDoc(doc(client, "users/client"), { role: "company", updatedAt: serverTimestamp() }));
  await assertFails(setDoc(doc(client, "companies/client"), companyRecord("client")));
  await assertFails(getDoc(doc(client, "users/register")));
});

test("catálogo público apenas para registros preparados e ativos; gravações exigem proprietário", async () => {
  const owner = login("publisher");
  const other = login("rival");
  const visitor = env.unauthenticatedContext().firestore();
  await assertSucceeds(Promise.all([registerCompany(owner, "publisher"), registerCompany(other, "rival")]));
  await env.withSecurityRulesDisabled(async context => {
    const db = context.firestore();
    await setDoc(doc(db, "companies/legacy"), { isActive: true, cnpj: "privado" });
    await setDoc(doc(db, "companies/inactive"), { catalogVersion: 1, isActive: false });
    await setDoc(doc(db, "products/legacy"), { companyId: "publisher", isActive: true, pricingNotes: "privado" });
    await setDoc(doc(db, "products/hidden-parent"), { ...productRecord("inactive") });
  });
  await assertSucceeds(updateDoc(doc(owner, "companies/publisher"), {
    gallery: Array.from({ length: 30 }, (_, i) => "https://example.test/gallery-" + i + ".png"),
    updatedAt: serverTimestamp(),
  }));
  await assertSucceeds(registerProduct(owner, "public", "publisher"));
  await assertSucceeds(registerProduct(owner, "full-media", "publisher", {
    media: { images: Array(5).fill("https://example.test/image"), videos: Array(2).fill("https://example.test/video") },
  }));
  await assertFails(registerProduct(other, "cross", "publisher"));
  await assertFails(registerProduct(owner, "invalid", "publisher", { media: { images: [{ url: "https://example.test/", email: "private" }], videos: [] } }));
  await assertFails(setDoc(doc(owner, "products/orphan"), productRecord("publisher")));
  await assertSucceeds(getDoc(doc(visitor, "companies/publisher")));
  await assertSucceeds(getDoc(doc(visitor, "products/public")));
  const filters = [where("catalogVersion", "==", 1), where("isActive", "==", true)];
  await assertSucceeds(getDocs(query(collection(visitor, "companies"), ...filters)));
  await assertSucceeds(getDocs(query(collection(visitor, "products"), ...filters, where("companyId", "==", "publisher"))));
  await assertFails(getDocs(collection(visitor, "companies")));
  await assertFails(getDocs(query(collection(visitor, "products"), ...filters)));
  for (const path of ["companies/legacy", "companies/inactive", "products/legacy", "products/hidden-parent",
    "companies/publisher/private/profile", "products/public/private/details", "users/publisher"]) {
    await assertFails(getDoc(doc(visitor, path)));
  }
  await assertFails(updateDoc(doc(visitor, "companies/publisher"), { description: "Mudança", updatedAt: serverTimestamp() }));
  await assertFails(updateDoc(doc(visitor, "products/public"), { isActive: false, updatedAt: serverTimestamp() }));
  await assertFails(updateDoc(doc(other, "companies/publisher"), { description: "Mudança", updatedAt: serverTimestamp() }));
  await assertFails(updateDoc(doc(other, "products/public"), { title: "Outro título", updatedAt: serverTimestamp() }));
  await assertFails(getDoc(doc(other, "companies/publisher/private/profile")));
  await assertFails(getDoc(doc(other, "products/public/private/details")));
  await assertFails(updateDoc(doc(owner, "companies/publisher"), { ownerId: "rival", updatedAt: serverTimestamp() }));
  await assertFails(updateDoc(doc(owner, "companies/publisher"), { address: { ...address, street: "Privado" }, updatedAt: serverTimestamp() }));
  await assertFails(updateDoc(doc(owner, "companies/publisher"), { catalogVersion: 2, updatedAt: serverTimestamp() }));
  await assertFails(updateDoc(doc(owner, "companies/publisher"), { gallery: [{ url: "https://example.test/", cnpj: "privado" }], updatedAt: serverTimestamp() }));
  await assertFails(updateDoc(doc(owner, "products/public"), { companyId: "rival", updatedAt: serverTimestamp() }));
  await assertSucceeds(updateDoc(doc(owner, "products/public"), { isActive: false, updatedAt: serverTimestamp() }));
  await assertFails(getDoc(doc(visitor, "products/public")));
  await assertSucceeds(getDoc(doc(owner, "products/public/private/details")));
});
