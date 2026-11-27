import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve, dirname, extname } from "node:path";
import { pathToFileURL } from "node:url";
import { initializeApp, deleteApp } from "firebase/app";
import { getAuth, connectAuthEmulator, deleteUser } from "firebase/auth";
import { getFirestore, connectFirestoreEmulator, getDoc, doc, deleteDoc, getDocs, collection, query, where } from "firebase/firestore";
import { resolveCartWith, buildWhatsappUrl } from "../src/utils/cart.js";
import { getCheckoutClientUid } from "../src/utils/cartCheckout.js";
if(process.env.FIRESTORE_EMULATOR_HOST!=="127.0.0.1:8080"||process.env.FIREBASE_AUTH_EMULATOR_HOST!=="127.0.0.1:9099"||process.env.IPARTY_UPLOAD_SIMULATION!=="1")throw new Error("Teste exige emuladores locais e simulação de upload.");
const serviceEnv = { DEV: true, VITE_USE_EMULATORS: "true", VITE_EMULATOR_REAL_MEDIA: "false" };
// Run the repository services, replacing only Vite's env/config boundary with this test app.
async function loadService(file) {
 const filename=resolve(file);
 let source=await readFile(filename,"utf8");
 source=source.replaceAll("import.meta.env",JSON.stringify(serviceEnv));
 source=source.replace(/from ["']([^"']+)["']/g,(_,specifier)=>{
  let target;
  if(specifier.endsWith("firebase/config") || (specifier.startsWith(".") && specifier.endsWith("firebase/auth"))) target="data:text/javascript,"+encodeURIComponent("export const {auth,db}=globalThis.__ipartyServiceTest;");
  else if(specifier.startsWith(".")){let p=resolve(dirname(filename),specifier);if(!extname(p))p+=".js";target=pathToFileURL(p).href;}
  else target=import.meta.resolve(specifier);
  return "from "+JSON.stringify(target);
 });
 return import("data:text/javascript;base64,"+Buffer.from(source).toString("base64"));
}
test("jornada real dos services: cadastro, login, upload simulado, CRUD, catálogo e galeria",{timeout:120000},async()=>{
 const app=initializeApp({apiKey:"demo-api-key",projectId:"demo-iparty-rules",authDomain:"demo-iparty-rules.firebaseapp.com"},"services-"+Date.now());
 const auth=getAuth(app);connectAuthEmulator(auth,"http://127.0.0.1:9099",{disableWarnings:true});
 const db=getFirestore(app);connectFirestoreEmulator(db,"127.0.0.1",8080);
 globalThis.__ipartyServiceTest={auth,db};
 let uid;let productId;
 try{
  const authService=await loadService("src/services/auth/authService.js");
  const users=await loadService("src/services/users/userService.js");
  const companies=await loadService("src/services/companies/companyService.js");
  const products=await loadService("src/services/products/productService.js");
  const media=await loadService("src/services/media/cloudinaryService.js");
  const email="services-"+Date.now()+"@example.test";const password="Demo12345!";
  const registered=await authService.register(email,password);uid=registered.user.uid;
  await companies.createCompany({uid,email,whatsapp:"41999999999",companyName:"Jornada services "+Date.now(),cnpj:"12345678901234",phone:"41999999999",categories:["buffet"],address:{zipCode:"80010000",street:"Rua",number:"1",neighborhood:"Centro",city:"Curitiba",state:"PR"}});
  const company=await companies.getActiveCompanyById(uid);
  await authService.logout();assert.equal(auth.currentUser,null);
  await assert.rejects(authService.login(email,"invalid-password"));
  await authService.login(email,password);assert.equal((await users.getUserById(uid)).role,"company");
  const image=await media.uploadImage(new File([await readFile(resolve("src/assets/images/logo.png"))],"iparty-validation-2026-11-16-logo.png",{type:"image/png"}));
  await companies.updateCompanyLogo(uid,image);await companies.updateCompanyCover(uid,image);
  const legacy="https://example.test/legacy.png";
  await companies.addCompanyGalleryImages(uid,[legacy,{...image,createdAt:new Date().toISOString()}]);
  await companies.removeCompanyGalleryImage(uid,legacy);
  const initial = await companies.getCompanyById(uid);
  await companies.updateCompany(uid,{...initial,companyName:"Nome atualizado",address:{...initial.address,street:"Nova rua"}});
  assert.equal((await companies.getCompanyById(uid)).address.street,"Nova rua");
  assert.equal((await companies.getCompanyById(uid)).gallery.length,1);
  const data={title:"Serviço integrado",description:"Serviço completo validado pelos services reais.",categories:["buffet"],pricing:{showPrice:true,value:100,label:"por evento"},media:{images:[image],videos:[]},availability:{requiresBookingDate:false,unavailableDates:[]},isActive:true};
  productId=await products.createProduct(uid,data);
  assert.equal((await products.getActiveProductById(productId)).pricing.value,100);
  await products.updateProduct(productId,{...data,pricing:{...data.pricing,value:200}});
  assert.equal((await products.getActiveProductById(productId)).pricing.value,200);

  const profile=await companies.getActiveCompanyBySlug(company.slug);assert.deepEqual(profile.address,{city:"Curitiba",state:"PR"});
  assert.ok((await companies.getActiveCompanies({state:"PR",city:"Curitiba",category:"buffet"})).some(item=>item.id===uid));
  await products.toggleProductStatus(productId,false);
  assert.equal(await products.getActiveProductById(productId),null);
  await products.toggleProductStatus(productId,true);
  assert.ok(await products.getActiveProductById(productId));
  assert.equal((await products.getProductById(productId)).availability.requiresBookingDate,false);
  await authService.logout();
  const items = [{ companyId: uid, productId, quantity: 2 }];
  const [visitorGroup] = await resolveCartWith(items, companies.getActiveCompanyById, products.getActiveProductById);
  assert.equal(visitorGroup.available[0].product.pricing.value,200);
  assert.equal(getCheckoutClientUid({}),null);
  assert.equal((await products.getProductsByCompany(uid,{activeOnly:true}))[0].id,productId);
  assert.equal((await getDoc(doc(db,"companies/"+uid))).data().cnpj,undefined);
  await assert.rejects(getDoc(doc(db,"companies/"+uid+"/private/profile")),e=>e.code==="permission-denied");
  await assert.rejects(getDoc(doc(db,"products/"+productId+"/private/details")),e=>e.code==="permission-denied");
  await assert.rejects(getDocs(collection(db,"companies")),e=>e.code==="permission-denied");
  assert.ok((await getDocs(query(collection(db,"products"),where("companyId","==",uid),where("catalogVersion","==",1),where("isActive","==",true)))).size);
  const clientEmail = "buyer-"+Date.now()+"@example.test";
  const buyer = (await authService.register(clientEmail,password)).user;
  await users.createClientUser({uid:buyer.uid,email:clientEmail,fullName:"Cliente Cart"});
  const client = await users.getUserById(buyer.uid);
  assert.equal(getCheckoutClientUid({authUser:buyer,userData:client}),buyer.uid);
  const [clientGroup] = await resolveCartWith(items, companies.getActiveCompanyById, products.getActiveProductById);
  const url = new URL(buildWhatsappUrl(clientGroup.company,clientGroup.available,"https://iparty.example"));
  assert.equal(url.origin + url.pathname,"https://wa.me/5541999999999");
  assert.match(url.searchParams.get("text"),/2× Serviço integrado/);
  await authService.logout();
  await authService.login(email,password);
  await products.deleteProduct(productId);
  assert.equal(await products.getActiveProductById(productId),null);
  await authService.logout();

 }finally{
  if(uid){
   // Source cleanup runs only through the explicit emulator admin endpoint SDK in other suites.
   if(auth.currentUser) { try {if(productId)await deleteDoc(doc(db,"products/"+productId));await deleteUser(auth.currentUser);} catch { /* Demo emulator is disposable. */ } }
  }
  delete globalThis.__ipartyServiceTest;await deleteApp(app);
 }
});
