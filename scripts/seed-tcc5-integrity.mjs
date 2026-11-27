import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { media, seedId } from "./seed-tcc5-data.mjs";

export const toolsDirectory = fileURLToPath(new URL("../.tools/", import.meta.url));

export const sha256 = bytes => createHash("sha256").update(bytes).digest("hex");

function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])]));
  }
  return value;
}

export const digest = value => sha256(JSON.stringify(canonical(value)));
export const timestampKey = value => value && [value.seconds, value.nanoseconds];

export function checkDocument(snapshot, expected) {
  if (!snapshot.exists) throw new Error("Documento ausente: " + expected.path);
  const fields = snapshot.data();
  const timestamps = Object.fromEntries(expected.timestamps.map(field => {
    const value = timestampKey(fields[field]);
    if (!value || !value.every(Number.isInteger)) throw new Error("Timestamp inválido: " + expected.path);
    delete fields[field];
    return [field, value];
  }));
  if (digest(fields) !== digest(expected.fields)) throw new Error("Conteúdo divergente: " + expected.path);
  return { path: expected.path, fields, timestamps };
}

export async function readPreparedMedia() {
  const dir = resolve(toolsDirectory, seedId + "-media");
  const manifest = JSON.parse(await readFile(resolve(dir, "manifest.json"), "utf8"));
  const sources = new Map(media.map(entry => [entry.id, entry]));
  if (!Array.isArray(manifest) || manifest.length !== sources.size ||
    new Set(manifest.map(entry => entry.id)).size !== sources.size) {
    throw new Error("Manifesto de mídia incompleto ou duplicado.");
  }
  return Promise.all(manifest.map(async entry => {
    const original = sources.get(entry.id);
    if (!original || original.source !== entry.source || entry.output !== entry.id + ".jpg" ||
      ![entry.width, entry.height, entry.bytes].every(value => Number.isInteger(value) && value > 0) ||
      Math.max(entry.width, entry.height) > original.maxEdge || entry.bytes > 5 * 1024 * 1024) {
      throw new Error("Entrada de mídia inválida: " + entry.id);
    }
    const bytes = await readFile(resolve(dir, entry.output));
    if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes.length !== entry.bytes || sha256(bytes) !== entry.sha256) {
      throw new Error("JPEG diverge do manifesto: " + entry.id);
    }
    return { id: entry.id, source: entry.source, output: entry.output, width: entry.width,
      height: entry.height, bytes: entry.bytes, sha256: entry.sha256 };
  }));
}
