import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {initializeApp,deleteApp} from "firebase/app";
import {getAuth,connectAuthEmulator} from "firebase/auth";
import {getFirestore,connectFirestoreEmulator} from "firebase/firestore";
if(process.env.FIRESTORE_EMULATOR_HOST!=="127.0.0.1:8080"||process.env.FIREBASE_AUTH_EMULATOR_HOST!=="127.0.0.1:9099")throw Error("Exige emuladores locais.");
async function load(path){let source=await readFile(path,"utf8");source=source.replace(/from ["']([^"']+)["']/g,(_,spec)=>{const target=spec.startsWith(".")?"data:text/javascript,"+encodeURIComponent("export const {auth,db}=globalThis.__clientTest;"):import.meta.resolve(spec);return "from "+JSON.stringify(target);});return import("data:text/javascript;base64,"+Buffer.from(source).toString("base64"));}
test("cadastro mínimo, leitura de perfil e login sem CPF ou endereço",{timeout:30000},async()=>{
 const app=initializeApp({apiKey:"demo-api-key",projectId:"demo-iparty-rules"},"client-"+Date.now());
 const auth=getAuth(app),db=getFirestore(app);connectAuthEmulator(auth,"http://127.0.0.1:9099",{disableWarnings:true});connectFirestoreEmulator(db,"127.0.0.1",8080);globalThis.__clientTest={auth,db};
 try{const service=await load("src/services/auth/authService.js"),users=await load("src/services/users/userService.js");const email="client-integration-"+Date.now()+"@example.test",password="Teste12345!";const registered=await service.register(email,password);await users.createClientUser({uid:registered.user.uid,fullName:"Cliente Teste",email});let profile=await users.getUserById(registered.user.uid);assert.equal(profile.role,"client");assert.equal(profile.fullName,"Cliente Teste");assert.equal("document" in profile,false);assert.equal("address" in profile,false);await service.logout();await service.login(email,password);profile=await users.getUserById(registered.user.uid);assert.equal(profile.role,"client");await service.logout();}finally{delete globalThis.__clientTest;await deleteApp(app);}
});
