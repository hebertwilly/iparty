import test from "node:test";
import assert from "node:assert/strict";
import {execFile} from "node:child_process";
import {promisify} from "node:util";
import {resolve} from "node:path";
import {initializeApp,deleteApp} from "firebase-admin/app";
import {getFirestore,Timestamp,GeoPoint} from "firebase-admin/firestore";
import {readBackup} from "../scripts/backup.js";
if(process.env.FIRESTORE_EMULATOR_HOST!=="127.0.0.1:8080")throw new Error("Somente emulador local.");
test("backup recursivo descobre subcoleção sob ancestral ausente e permite restaurar tipos",{timeout:60000},async()=>{
 const projectId="demo-recursive-"+Date.now();const app=initializeApp({projectId},"recursive-"+Date.now());const db=getFirestore(app);
 const parent=db.doc("companies/present");const missingChild=db.doc("companies/missing/events/event");
 const source={createdAt:new Timestamp(123,456000),point:new GeoPoint(-25,-49),bytes:Buffer.from([1,2]),ref:parent};
 try{
  await parent.set({name:"Sintética"});await missingChild.set(source);
  const dir=resolve("backups/recursive-test-"+Date.now());
  await promisify(execFile)(process.execPath,[resolve("scripts/backup-firestore.mjs"),"--project",projectId,"--output-dir",dir],{env:process.env});
  const {collections}=await readBackup(dir,projectId,db);
  assert.equal(collections.companies.length,1);assert.equal(collections["companies/missing/events"].length,1);
  const saved=collections["companies/missing/events"][0];assert.equal(saved.id,"event");assert.deepEqual(saved.data,source);
  await missingChild.set({changed:true});
  await missingChild.set(saved.data);assert.deepEqual((await missingChild.get()).data(),source);
 }finally{await deleteApp(app);}
});
