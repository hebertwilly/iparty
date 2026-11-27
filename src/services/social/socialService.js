import { average, collection, count, deleteDoc, doc, getAggregateFromServer, getDocFromServer, getDocsFromServer, limit, query, serverTimestamp, setDoc, where } from "firebase/firestore";
import { z } from "zod";
import { db } from "../../firebase/config";
export const reviewSchema=z.object({rating:z.number().int().min(1).max(5),comment:z.string().trim().max(500)});
const key=(companyId,uid)=>companyId+"_"+uid;
export async function getFavorite(uid,companyId){return (await getDocFromServer(doc(db,"favorites",key(companyId,uid)))).exists();}
export async function setFavorite(uid,companyId,enabled){const ref=doc(db,"favorites",key(companyId,uid));if(enabled)await setDoc(ref,{uid,companyId,createdAt:serverTimestamp()});else await deleteDoc(ref);}
export async function listFavorites(uid){const result=await getDocsFromServer(query(collection(db,"favorites"),where("uid","==",uid),limit(100)));return result.docs.map(d=>d.data().companyId);}
export async function listReviews(companyId){const result=await getDocsFromServer(query(collection(db,"reviews"),where("companyId","==",companyId),limit(100)));return result.docs.map(d=>({id:d.id,...d.data()}));}
export async function saveReview(uid,companyId,input){const value=reviewSchema.parse(input);await setDoc(doc(db,"reviews",key(companyId,uid)),{uid,companyId,...value,updatedAt:serverTimestamp()});}
export async function deleteReview(uid,companyId){await deleteDoc(doc(db,"reviews",key(companyId,uid)));}

export async function getReviewSummary(companyId){const snapshot=await getAggregateFromServer(query(collection(db,"reviews"),where("companyId","==",companyId)),{total:count(),average:average("rating")});return snapshot.data();}

export async function getOwnReview(uid,companyId){const snapshot=await getDocFromServer(doc(db,"reviews",key(companyId,uid)));return snapshot.exists()?{id:snapshot.id,...snapshot.data()}:null;}
