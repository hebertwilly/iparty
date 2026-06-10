import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "../../firebase/config";

export const createCompany = async ({
  uid,
  companyName,
  cnpj,
  phone,
  whatsapp,
  email,
  categories,
  address,
  description = "",
  instagram = "",
  website = "",
}) => {
  const companyRef = doc(db, "companies", uid);

  await setDoc(companyRef, {
    uid,
    ownerId: uid,

    companyName,
    cnpj,
    phone,
    whatsapp,
    email,

    categories,

    address,

    description,
    instagram,
    website,

    logoUrl: "",
    coverImageUrl: "",
    gallery: [],

    ratingAverage: 0,
    totalReviews: 0,

    isActive: true,

    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
};

export const getCompanyById = async (uid) => {
  const companyRef = doc(db, "companies", uid);
  const companySnapshot = await getDoc(companyRef);

  if (!companySnapshot.exists()) {
    return null;
  }

  return companySnapshot.data();
};

export const updateCompany = async (uid, data) => {
  const companyRef = doc(db, "companies", uid);

  const allowedData = {
    companyName: data.companyName,
    phone: data.phone,
    whatsapp: data.whatsapp,
    categories: data.categories,
    address: data.address,
    description: data.description,
    instagram: data.instagram,
    website: data.website,
    updatedAt: serverTimestamp(),
  };

  await updateDoc(companyRef, allowedData);
};

export const updateCompanyCover = async (uid, coverImageUrl) => {
  const companyRef = doc(db, "companies", uid);

  await updateDoc(companyRef, {
    coverImageUrl,
    updatedAt: serverTimestamp(),
  });
};

export const updateCompanyLogo = async (uid, logoUrl) => {
  const companyRef = doc(db, "companies", uid);

  await updateDoc(companyRef, {
    logoUrl,
    updatedAt: serverTimestamp(),
  });
};