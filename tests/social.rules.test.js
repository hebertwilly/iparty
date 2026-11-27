import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { initializeTestEnvironment, assertFails, assertSucceeds } from "@firebase/rules-unit-testing";
import {
  average, collection, count, doc, getAggregateFromServer, getDoc, getDocs, query,
  setDoc, updateDoc, deleteDoc, serverTimestamp, where,
} from "firebase/firestore";

const env = await initializeTestEnvironment({
  projectId: "demo-iparty-social",
  firestore: { host: "127.0.0.1", port: 8080, rules: readFileSync(new URL("../firestore.rules", import.meta.url), "utf8") },
});
test.after(() => env.cleanup());
test.beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async context => {
    const db = context.firestore();
    await Promise.all([
      setDoc(doc(db, "users/a"), { role: "client" }),
      setDoc(doc(db, "users/b"), { role: "client" }),
      setDoc(doc(db, "users/owner"), { role: "company" }),
      setDoc(doc(db, "companies/co"), { catalogVersion: 1, isActive: true }),
      setDoc(doc(db, "companies/inactive"), { catalogVersion: 1, isActive: false }),
    ]);
  });
});

function client(uid) {
  return env.authenticatedContext(uid).firestore();
}

const favorite = (uid, companyId = "co") => ({ uid, companyId, createdAt: serverTimestamp() });
const review = (uid, rating, comment = "Comentário sintético", companyId = "co") =>
  ({ uid, companyId, rating, comment, updatedAt: serverTimestamp() });

test("favoritos são privados ao autor e podem ser removidos após desativação ou exclusão da empresa", async () => {
  const a = client("a");
  const b = client("b");
  const visitor = env.unauthenticatedContext().firestore();

  await assertSucceeds(setDoc(doc(a, "favorites/co_a"), favorite("a")));
  await assertSucceeds(setDoc(doc(b, "favorites/co_b"), favorite("b")));
  await assertFails(getDoc(doc(b, "favorites/co_a")));
  await assertFails(getDoc(doc(visitor, "favorites/co_a")));
  await assertFails(deleteDoc(doc(b, "favorites/co_a")));
  await assertFails(setDoc(doc(client("owner"), "favorites/co_owner"), favorite("owner")));
  await assertFails(setDoc(doc(a, "favorites/inactive_a"), favorite("a", "inactive")));
  await assertFails(setDoc(doc(a, "favorites/missing_a"), favorite("a", "missing")));
  const own = query(collection(client("a"), "favorites"), where("uid", "==", "a"));
  assert.equal((await assertSucceeds(getDocs(own))).size, 1);
  await assertFails(getDocs(query(collection(b, "favorites"), where("uid", "==", "a"))));

  await env.withSecurityRulesDisabled(context =>
    updateDoc(doc(context.firestore(), "companies/co"), { isActive: false }));
  await assertSucceeds(deleteDoc(doc(a, "favorites/co_a")));
  await env.withSecurityRulesDisabled(context => deleteDoc(doc(context.firestore(), "companies/co")));
  await assertSucceeds(deleteDoc(doc(b, "favorites/co_b")));
});

test("avaliações validam papéis, autoria, notas e limites de comentário", async () => {
  const a = client("a");
  const b = client("b");
  const visitor = env.unauthenticatedContext().firestore();

  for (const rating of [0, 6, 2.5, "5"]) {
    await assertFails(setDoc(doc(a, "reviews/co_a"), review("a", rating)));
  }
  await assertFails(setDoc(doc(a, "reviews/co_a"), review("a", 5, "x".repeat(501))));
  await assertFails(setDoc(doc(a, "reviews/other"), review("a", 5)));
  await assertFails(setDoc(doc(a, "reviews/inactive_a"), review("a", 5, "", "inactive")));
  await assertFails(setDoc(doc(client("owner"), "reviews/co_owner"), review("owner", 5)));
  await assertFails(setDoc(doc(visitor, "reviews/co_a"), review("a", 5)));
  await assertSucceeds(setDoc(doc(a, "reviews/co_a"), review("a", 5, "x".repeat(500))));
  await assertSucceeds(getDoc(doc(visitor, "reviews/co_a")));
  await assertFails(updateDoc(doc(b, "reviews/co_a"), { rating: 1, updatedAt: serverTimestamp() }));
  await assertFails(deleteDoc(doc(b, "reviews/co_a")));
  await assertFails(updateDoc(doc(a, "reviews/co_a"), { comment: "x".repeat(501), updatedAt: serverTimestamp() }));
  await assertFails(updateDoc(doc(a, "reviews/co_a"), { rating: 1, average: 5, updatedAt: serverTimestamp() }));
  await assertSucceeds(updateDoc(doc(a, "reviews/co_a"), { rating: 1, updatedAt: serverTimestamp() }));
  await assertSucceeds(deleteDoc(doc(a, "reviews/co_a")));
});

test("consulta pública de média e contagem acompanha criação, edição e exclusão de duas avaliações", async () => {
  const a = client("a");
  const b = client("b");
  const visitor = env.unauthenticatedContext().firestore();
  const publicReviews = query(collection(visitor, "reviews"), where("companyId", "==", "co"));
  const summary = async () => (await assertSucceeds(getAggregateFromServer(publicReviews, { total: count(), average: average("rating") }))).data();

  assert.deepEqual(await summary(), { total: 0, average: null });
  await assertSucceeds(setDoc(doc(a, "reviews/co_a"), review("a", 5)));
  await assertSucceeds(setDoc(doc(b, "reviews/co_b"), review("b", 2)));
  assert.deepEqual(await summary(), { total: 2, average: 3.5 });
  await assertSucceeds(setDoc(doc(a, "reviews/co_a"), review("a", 4)));
  assert.deepEqual(await summary(), { total: 2, average: 3 });
  await assertSucceeds(deleteDoc(doc(b, "reviews/co_b")));
  assert.deepEqual(await summary(), { total: 1, average: 4 });
});
