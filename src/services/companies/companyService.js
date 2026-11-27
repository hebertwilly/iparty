import { getMediaUrl } from "../../utils/mediaUrl";
import { removeGalleryImage } from "../../utils/gallery";
import {
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  query,
  writeBatch,
  updateDoc,
  where,
  serverTimestamp,
  runTransaction,
} from "firebase/firestore";

import { db } from "../../firebase/config";
export const createCompany = async ({ uid, companyName, cnpj, phone, whatsapp, email, categories, address }) => {
  const companyRef = doc(db, "companies", uid);
  const userRef = doc(db, "users", uid);
  await runTransaction(db, async (transaction) => {
    const user = await transaction.get(userRef);
    if (user.exists() && user.data().role !== "company") {
      throw new Error("Esta conta já possui um perfil de cliente.");
    }
    const company = await transaction.get(companyRef);
    if (company.exists()) {
      if (company.data().ownerId !== uid) throw new Error("Proprietário da empresa inválido.");
      return;
    }
    if (!user.exists()) {
      transaction.set(userRef, {
        uid, role: "company", displayName: companyName, email, phone,
        createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
      });
    }
    transaction.set(companyRef, {
      uid, ownerId: uid, catalogVersion: 1,
      companyName, slug: "empresa~" + uid, whatsapp, categories,
      address: { city: address.city, state: address.state },
      description: "", instagram: "", website: "",
      logoUrl: "", coverImageUrl: "", gallery: [],
      isActive: true, createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
    });
    transaction.set(doc(companyRef, "private", "profile"), { cnpj, email, phone, address, updatedAt: serverTimestamp() });
  });
};

export const getCompanyById = async (uid) => {
  const companyRef = doc(db, "companies", uid);
  const companySnapshot = await getDoc(companyRef);

  if (!companySnapshot.exists()) {
    return null;
  }

  const company = companySnapshot.data();
  if (company.catalogVersion !== 1) return company;

  const details = (await getDoc(doc(companyRef, "private", "profile"))).data();
  return { ...company, ...details, address: details?.address || company.address };
};

export const getActiveCompanyBySlug = async (slug) => {
  const companiesRef = collection(db, "companies");
  const companiesQuery = query(
    companiesRef,
    where("slug", "==", slug),
    where("catalogVersion", "==", 1),
    where("isActive", "==", true)
  );
  const snapshot = await getDocs(companiesQuery);
  const companyDoc = snapshot.docs[0];

  if (!companyDoc) return null;

  const company = companyDoc.data();
  return {
    id: companyDoc.id,
    slug: company.slug,
    companyName: company.companyName,
    coverImageUrl: company.coverImageUrl,
    logoUrl: company.logoUrl,
    categories: company.categories,
    description: company.description,
    gallery: company.gallery,
    address: { city: company.address?.city || "", state: company.address?.state || "" },
  };
};

export const getActiveCompanyById = async (companyId) => {
  const ref = doc(db, "companies", companyId);
  let snapshot;
  try {
    snapshot = await getDocFromServer(ref);
  } catch (error) {
    if (error.code === "permission-denied") return null;
    throw error;
  }
  if (!snapshot.exists() || snapshot.data().isActive !== true || snapshot.data().catalogVersion !== 1) return null;
  const company = snapshot.data();
  return {
    id: snapshot.id,
    slug: company.slug,
    companyName: company.companyName,
    contactWhatsapp: company.whatsapp,
  };
};

export const updateCompany = async (uid, data) => {
  const companyRef = doc(db, "companies", uid);
  const batch = writeBatch(db);
  batch.update(companyRef, {
    companyName: data.companyName, whatsapp: data.whatsapp, categories: data.categories,
    address: { city: data.address.city, state: data.address.state },
    description: data.description, instagram: data.instagram || "", website: data.website || "",
    updatedAt: serverTimestamp(),
  });
  batch.set(doc(companyRef, "private", "profile"), {
    phone: data.phone, address: data.address, updatedAt: serverTimestamp(),
  }, { merge: true });
  await batch.commit();
};

export const updateCompanyCover = async (uid, coverImageUrl) => {
  const companyRef = doc(db, "companies", uid);

  await updateDoc(companyRef, {
    coverImageUrl: getMediaUrl(coverImageUrl),
    updatedAt: serverTimestamp(),
  });
};

export const updateCompanyLogo = async (uid, logoUrl) => {
  const companyRef = doc(db, "companies", uid);

  await updateDoc(companyRef, {
    logoUrl: getMediaUrl(logoUrl),
    updatedAt: serverTimestamp(),
  });
};

export const addCompanyGalleryImages = async (uid, images) => {
  const companyRef = doc(db, "companies", uid);
  await runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(companyRef);
    if (!snapshot.exists()) throw new Error("Empresa não encontrada.");
    const gallery = snapshot.data().gallery || [];
    if (gallery.length + images.length > 30) {
      throw new Error("A galeria pode ter no máximo 30 imagens.");
    }
    transaction.update(companyRef, {
      gallery: [...gallery, ...images.map(getMediaUrl)],
      updatedAt: serverTimestamp(),
    });
  });
};

export const removeCompanyGalleryImage = async (uid, publicId) => {
  const companyRef = doc(db, "companies", uid);
  await runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(companyRef);
    if (!snapshot.exists()) throw new Error("Empresa não encontrada.");
    const gallery = snapshot.data().gallery || [];
    transaction.update(companyRef, {
      gallery: removeGalleryImage(gallery, publicId),
      updatedAt: serverTimestamp(),
    });
  });
};



export const getActiveCompanies = async ({
  city,
  state,
  category,
} = {}) => {
  const companiesRef = collection(db, "companies");

  const constraints = [
    where("catalogVersion", "==", 1),    where("isActive", "==", true),
  ];

  if (city) {
    constraints.push(
      where("address.city", "==", city)
    );
  }

  if (state) {
    constraints.push(
      where("address.state", "==", state)
    );
  }

  if (category && category !== "todos") {
    constraints.push(
      where("categories", "array-contains", category)
    );
  }

  const companiesQuery = query(
    companiesRef,
    ...constraints
  );

  const snapshot = await getDocs(companiesQuery);

  return snapshot.docs.map((companyDoc) => ({
    ...companyDoc.data(),
    id: companyDoc.id,
  }));
};
