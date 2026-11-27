// Read-only, unauthenticated inventory. This script has no production write calls.
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { loadEnv } from "vite";
import { initializeApp, deleteApp } from "firebase/app";
import { getFirestore, getDocs, collection, query, limit, terminate, Timestamp, GeoPoint, Bytes, DocumentReference } from "firebase/firestore";
import { Timestamp as AdminTimestamp, GeoPoint as AdminGeoPoint } from "firebase-admin/firestore";
import { writeBackup } from "./backup.js";
const args=process.argv.slice(2);const option=name=>{const i=args.indexOf(name);return i<0?null:args[i+1];};
const projectId=option("--project");const backupDir=option("--backup-dir");
if(projectId!=="iparty-2c098"||!backupDir||process.env.FIRESTORE_EMULATOR_HOST)throw new Error("Exige o projeto real explicitamente confirmado e um novo diretório local de backup.");
const env=loadEnv("production",process.cwd(),"VITE_");
if(env.VITE_FIREBASE_PROJECT_ID!==projectId)throw new Error("Project ID local divergente.");
const app=initializeApp({apiKey:env.VITE_FIREBASE_API_KEY,projectId,appId:env.VITE_FIREBASE_APP_ID,authDomain:env.VITE_FIREBASE_AUTH_DOMAIN},"readonly-audit");
const db=getFirestore(app);
const normalize=value=>{
 if(value instanceof Timestamp)return new AdminTimestamp(value.seconds,value.nanoseconds);
 if(value instanceof GeoPoint)return new AdminGeoPoint(value.latitude,value.longitude);
 if(value instanceof Bytes)return Buffer.from(value.toUint8Array());
 if(value instanceof DocumentReference)return {path:value.path,get(){}};
 if(Array.isArray(value))return value.map(normalize);
 if(value&&typeof value==="object")return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,normalize(v)]));
 return value;
};
const names=["companies","products","users","favorites","reviews"];
const results={};const captured={};
try{
 for(const name of names){
  try{const snap=await getDocs(query(collection(db,name),limit(1000)));captured[name]=snap.docs.map(d=>({id:d.id,data:normalize(d.data())}));results[name]={readableAnonymously:true,count:snap.size,capped:snap.size===1000};}
  catch(error){results[name]={readableAnonymously:false,error:error.code||"unknown"};}
 }
 const companies=captured.companies||[];const products=captured.products||[];const ids=new Set(companies.map(d=>d.id));
 const slugs=companies.map(d=>d.data.slug).filter(s=>typeof s==="string"&&s);
 const summary={date:new Date().toISOString().slice(0,10),projectId,operation:"read-only-anonymous",collections:results,backupCoverage:{complete:false,included:Object.keys(captured),excluded:["Authentication accounts","Cloudinary files","subcollections","collections denied by rules"],note:"Partial snapshot, not a complete backup."},legacy:{companiesWithoutSlug:companies.filter(d=>!d.data.slug).length,duplicateSlugs:slugs.length-new Set(slugs).size,invalidSlugs:companies.filter(({id,data})=>data.slug && data.slug!=="empresa~"+id && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(data.slug)).length,ownerMismatch:companies.filter(d=>d.data.ownerId!==d.id||d.data.uid!==d.id).length,productsWithoutCompany:products.filter(d=>!ids.has(d.data.companyId)).length,administrativeCompanyFields:[...new Set(companies.flatMap(d=>Object.keys(d.data)))].sort(),administrativeProductFields:[...new Set(products.flatMap(d=>Object.keys(d.data)))].sort(),companyImages:companies.map(d=>({logoType:typeof d.data.logoUrl,coverType:typeof d.data.coverImageUrl,galleryCount:Array.isArray(d.data.gallery)?d.data.gallery.length:0})),productCount:products.length}};
 const dir=resolve(backupDir);await mkdir(dir,{recursive:true});await writeBackup(dir,projectId,captured);
 await writeFile(resolve(dir,"coverage.json"),JSON.stringify(summary,null,2),{flag:"wx"});
 await mkdir("docs/evidencias/2026-11-16",{recursive:true});await writeFile("docs/evidencias/2026-11-16/firebase-readonly-inventory.json",JSON.stringify(summary,null,2));
 console.log(JSON.stringify({projectId,collections:results,legacy:{companiesWithoutSlug:summary.legacy.companiesWithoutSlug,duplicateSlugs:summary.legacy.duplicateSlugs,ownerMismatch:summary.legacy.ownerMismatch,productsWithoutCompany:summary.legacy.productsWithoutCompany},backupComplete:false,backupDir:dir}));
}finally{await terminate(db);await deleteApp(app);}
