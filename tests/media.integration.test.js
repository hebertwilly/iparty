import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
if(process.env.IPARTY_UPLOAD_SIMULATION!=="1")throw new Error("Inicie a simulação local e defina IPARTY_UPLOAD_SIMULATION=1.");
test("upload usa multipart no mock local e trata falha sem gravar imagem",async()=>{
 const source=(await readFile(new URL("../src/services/media/cloudinaryService.js",import.meta.url),"utf8")).replaceAll("import.meta.env","({ DEV:true, VITE_USE_EMULATORS:'true' })");
 const {uploadImage}=await import("data:text/javascript;base64,"+Buffer.from(source).toString("base64"));
 const bytes=await readFile(new URL("../src/assets/images/logo.png",import.meta.url));
 const file=new File([bytes],"logo.png",{type:"image/png"});
 await fetch("http://127.0.0.1:4010/cloudinary/__control/reset",{method:"POST"});
 try {
   const result=await uploadImage(file);
   assert.equal(result.url,"http://127.0.0.1:5173/src/assets/images/logo.png");
   assert.match(result.publicId,/^iparty-demo-/);
   await fetch("http://127.0.0.1:4010/cloudinary/__control/fail",{method:"POST"});
   await assert.rejects(uploadImage(file),/Falha de upload simulada/);
   await assert.rejects(uploadImage(new File(["bad"],"bad.txt",{type:"text/plain"})),/Selecione uma imagem/);
   await assert.rejects(uploadImage(new File([new Uint8Array(5*1024*1024+1)],"large.png",{type:"image/png"})),/5MB/);
   const originalFetch=globalThis.fetch;
   try{globalThis.fetch=async()=>{throw new TypeError("Conexão indisponível no transporte de teste");};await assert.rejects(uploadImage(file),/Conexão indisponível/);}
   finally{globalThis.fetch=originalFetch;}
 } finally {await fetch("http://127.0.0.1:4010/cloudinary/__control/reset",{method:"POST"});}
});
