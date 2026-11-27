// Read-only authenticated backup. No deploy, migration or source writes.
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { writeBackup, readBackup } from "./backup.js";
const args=process.argv.slice(2);const option=name=>{const i=args.indexOf(name);return i<0?null:args[i+1];};
const projectId=option("--project"),directory=option("--output-dir");
if(!projectId||!directory)throw new Error("Uso: --project PROJECT_ID --output-dir NOVO_DIRETORIO");
if(!process.env.FIRESTORE_EMULATOR_HOST&&projectId!=="iparty-2c098")throw new Error("Projeto real não autorizado pelo plano.");
initializeApp({projectId});const db=getFirestore();const collections={};let documents=0;
async function walk(collection){
 const rows=[];collections[collection.path]=rows;
 // listDocuments also discovers missing ancestors which still have subcollections.
 for(const ref of await collection.listDocuments()){
  const snapshot=await ref.get();if(snapshot.exists){rows.push({id:ref.id,data:snapshot.data()});documents++;}
  for(const child of await ref.listCollections())await walk(child);
 }
}
for(const rootCollection of await db.listCollections())await walk(rootCollection);
const dir=resolve(directory);await mkdir(dir,{recursive:true});await writeBackup(dir,projectId,collections);await readBackup(dir,projectId,db);
const coverage={projectId,firestoreCollections:Object.keys(collections).length,documents,recursiveFirestore:true,completeProjectBackup:false,excluded:["Authentication accounts and password hashes","Cloudinary originals/configuration","Storage objects"],consistency:"Freeze writes during this recursive snapshot; it is not a point-in-time export."};
await writeFile(resolve(dir,"coverage.json"),JSON.stringify(coverage,null,2),{flag:"wx",mode:0o600});console.log(JSON.stringify(coverage));
