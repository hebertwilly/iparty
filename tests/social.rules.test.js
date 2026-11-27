import test from "node:test";
import {readFileSync} from "node:fs";
import {initializeTestEnvironment,assertFails,assertSucceeds} from "@firebase/rules-unit-testing";
import {doc,getDoc,setDoc,updateDoc,deleteDoc,serverTimestamp} from "firebase/firestore";
const env=await initializeTestEnvironment({projectId:"demo-iparty-social",firestore:{host:"127.0.0.1",port:8080,rules:readFileSync(new URL("../firestore.rules",import.meta.url),"utf8")}});
test.after(()=>env.cleanup());
test("favoritos e avaliações isolam autores e rejeitam dados manipulados",async()=>{
 await env.clearFirestore();await env.withSecurityRulesDisabled(async c=>{const db=c.firestore();await setDoc(doc(db,"users/a"),{role:"client"});await setDoc(doc(db,"users/b"),{role:"client"});await setDoc(doc(db,"users/owner"),{role:"company"});await setDoc(doc(db,"companies/co"),{catalogVersion:1,isActive:true});await setDoc(doc(db,"companies/inactive"),{isActive:false});});
 const a=env.authenticatedContext("a").firestore(),b=env.authenticatedContext("b").firestore(),owner=env.authenticatedContext("owner").firestore(),visitor=env.unauthenticatedContext().firestore();
 const fav={uid:"a",companyId:"co",createdAt:serverTimestamp()};await assertSucceeds(setDoc(doc(a,"favorites/co_a"),fav));await assertFails(getDoc(doc(b,"favorites/co_a")));await assertFails(deleteDoc(doc(b,"favorites/co_a")));await assertFails(setDoc(doc(owner,"favorites/co_owner"),{uid:"owner",companyId:"co",createdAt:serverTimestamp()}));
 const review={uid:"a",companyId:"co",rating:5,comment:"Bom",updatedAt:serverTimestamp()};await assertSucceeds(setDoc(doc(a,"reviews/co_a"),review));await assertSucceeds(getDoc(doc(visitor,"reviews/co_a")));await assertFails(updateDoc(doc(b,"reviews/co_a"),{rating:1,updatedAt:serverTimestamp()}));await assertFails(updateDoc(doc(a,"reviews/co_a"),{rating:6,updatedAt:serverTimestamp()}));await assertFails(updateDoc(doc(a,"reviews/co_a"),{rating:4,average:5,updatedAt:serverTimestamp()}));await assertFails(setDoc(doc(a,"reviews/other"),review));await assertFails(setDoc(doc(a,"reviews/inactive_a"),{...review,companyId:"inactive"}));await assertSucceeds(updateDoc(doc(a,"reviews/co_a"),{rating:4,updatedAt:serverTimestamp()}));await assertSucceeds(deleteDoc(doc(a,"reviews/co_a")));
});
