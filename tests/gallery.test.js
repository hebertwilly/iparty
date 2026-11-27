import test from "node:test";
import assert from "node:assert/strict";
import { sortGallery, removeGalleryImage } from "../src/utils/gallery.js";
test("últimos eventos ordenam datas e preservam fallback de mídia legada sem quebrar em entradas nulas", () => {
  const first = { url: "a", createdAt: "2026-01-01" };
  const last = { url: "b", createdAt: "2026-11-01" };
  assert.deepEqual(sortGallery([null, first, "legacy", {url:"invalid",createdAt:"invalid"}, last]), [last,first,{url:"invalid",createdAt:"invalid"},"legacy"]);
  assert.deepEqual(sortGallery(null), []);
});

test("remoção de mídia legada não remove outras imagens sem publicId", () => {
  assert.deepEqual(removeGalleryImage(["a","b",{url:"c",publicId:"id"}],"b"),["a",{url:"c",publicId:"id"}]);
  assert.deepEqual(removeGalleryImage(["a",{url:"c",publicId:"id"}],"id"),["a"]);
  assert.throws(()=>removeGalleryImage(["a","b"],undefined));
});
