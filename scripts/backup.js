import { createHash } from "node:crypto";
import { Timestamp, GeoPoint } from "firebase-admin/firestore";
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
export function encodeValue(value) {
  if (value instanceof Timestamp) return { type: "timestamp", seconds: value.seconds, nanoseconds: value.nanoseconds };
  if (value instanceof GeoPoint) return { type: "geopoint", latitude: value.latitude, longitude: value.longitude };
  if (value instanceof Date) return { type: "date", value: value.toISOString() };
  if (Buffer.isBuffer(value) || value instanceof Uint8Array) return { type: "bytes", value: Buffer.from(value).toString("base64") };
  if (value && typeof value.path === "string" && typeof value.get === "function") return { type: "reference", path: value.path };
  if (Array.isArray(value)) return { type: "array", value: value.map(encodeValue) };
  if (value && typeof value === "object") return { type: "map", value: Object.fromEntries(Object.entries(value).map(([k,v])=>[k,encodeValue(v)])) };
  if (typeof value === "number" && !Number.isFinite(value)) return { type: "number", value: String(value) };
  return { type: "scalar", value };
}
export function decodeValue(value, db) {
  switch(value.type) {
    case "timestamp": return new Timestamp(value.seconds,value.nanoseconds);
    case "geopoint": return new GeoPoint(value.latitude,value.longitude);
    case "date": return new Date(value.value);
    case "bytes": return Buffer.from(value.value,"base64");
    case "reference": return db.doc(value.path);
    case "array": return value.value.map(v=>decodeValue(v,db));
    case "map": return Object.fromEntries(Object.entries(value.value).map(([k,v])=>[k,decodeValue(v,db)]));
    case "number": return Number(value.value);
    case "scalar": return value.value;
    default: throw new Error("Tipo de backup inválido.");
  }
}
export async function writeBackup(dir, projectId, collections) {
  const payload=JSON.stringify({format:2,projectId,capturedAt:new Date().toISOString(),collections:encodeValue(collections)},null,2);
  const manifest={format:2,projectId,sha256:createHash("sha256").update(payload).digest("hex"),counts:Object.fromEntries(Object.entries(collections).map(([name,docs])=>[name,docs.length]))};
  await writeFile(resolve(dir,"backup.json"),payload,{flag:"wx",mode:0o600});
  await writeFile(resolve(dir,"manifest.json"),JSON.stringify(manifest,null,2),{flag:"wx",mode:0o600});
  await readBackup(dir,projectId);
}
export async function readBackup(dir,projectId,db) {
  const payload=await readFile(resolve(dir,"backup.json"),"utf8");
  const manifest=JSON.parse(await readFile(resolve(dir,"manifest.json"),"utf8"));
  const backup=JSON.parse(payload);
  if (backup.format!==2 || backup.projectId!==projectId || manifest.projectId!==projectId || createHash("sha256").update(payload).digest("hex")!==manifest.sha256) throw new Error("Backup inválido: projeto, formato ou checksum divergente.");
  // References require the target database to decode; checksum verification doesn't.
  if (!db) return manifest;
  const collections=decodeValue(backup.collections,db);
  for(const [name,docs] of Object.entries(collections)) if(manifest.counts[name]!==docs.length) throw new Error("Contagem do backup divergente.");
  return {collections,manifest};
}
