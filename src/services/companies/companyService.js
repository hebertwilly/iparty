import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  updateDoc,
  where,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "../../firebase/config";

const generateSlug = (text) => {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
};

const generateUniqueCompanySlug = async (companyName, uid) => {
  const baseSlug = generateSlug(companyName);
  let slug = baseSlug;
  let counter = 2;

  while (true) {
    const companiesRef = collection(db, "companies");
    const q = query(companiesRef, where("slug", "==", slug));
    const snapshot = await getDocs(q);

    const slugAlreadyExists = snapshot.docs.some(
      (docItem) => docItem.id !== uid
    );

    if (!slugAlreadyExists) {
      return slug;
    }

    slug = `${baseSlug}-${counter}`;
    counter += 1;
  }
};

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

  const slug = await generateUniqueCompanySlug(companyName, uid);

  await setDoc(companyRef, {
    uid,
    ownerId: uid,

    companyName,
    slug,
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

    metrics: {
      profileViews: 0,
      whatsappClicks: 0,
      quoteRequests: 0,
      productViews: 0,
    },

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
  const companySnapshot = await getDoc(companyRef);

  if (!companySnapshot.exists()) {
    throw new Error("Empresa não encontrada.");
  }

  const currentCompany = companySnapshot.data();

  const shouldUpdateSlug =
    data.companyName &&
    data.companyName !== currentCompany.companyName;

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

  if (shouldUpdateSlug || !currentCompany.slug) {
    allowedData.slug = await generateUniqueCompanySlug(data.companyName, uid);
  }

  if (!currentCompany.metrics) {
    allowedData.metrics = {
      profileViews: 0,
      whatsappClicks: 0,
      quoteRequests: 0,
      productViews: 0,
    };
  }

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

export const addCompanyGalleryImages = async (uid, images) => {
  const companyRef = doc(db, "companies", uid);
  const companySnapshot = await getDoc(companyRef);

  if (!companySnapshot.exists()) {
    throw new Error("Empresa não encontrada.");
  }

  const currentGallery = companySnapshot.data().gallery || [];

  await updateDoc(companyRef, {
    gallery: [...currentGallery, ...images],
    updatedAt: serverTimestamp(),
  });
};

export const removeCompanyGalleryImage = async (uid, publicId) => {
  const companyRef = doc(db, "companies", uid);
  const companySnapshot = await getDoc(companyRef);

  if (!companySnapshot.exists()) {
    throw new Error("Empresa não encontrada.");
  }

  const currentGallery = companySnapshot.data().gallery || [];

  const updatedGallery = currentGallery.filter(
    (image) => image.publicId !== publicId
  );

  await updateDoc(companyRef, {
    gallery: updatedGallery,
    updatedAt: serverTimestamp(),
  });
};