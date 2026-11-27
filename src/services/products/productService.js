import { getMediaUrl } from "../../utils/mediaUrl";
import {
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";

import { db } from "../../firebase/config";

const catalogFields = (data) => ({
  title: data.title, description: data.description, categories: data.categories,
  pricing: { ...data.pricing, label: data.pricing.showPrice ? data.pricing.label : "" },
  media: { images: data.media.images.map(getMediaUrl), videos: data.media.videos.map(getMediaUrl) },
  isActive: data.isActive, updatedAt: serverTimestamp(),
});

const privateFields = (data) => ({
  pricingNotes: data.pricingNotes || "", pricingLabel: data.pricing.label,
  availability: data.availability, updatedAt: serverTimestamp(),
});

const productDetails = (productRef) => doc(productRef, "private", "details");

export const createProduct = async (companyId, data) => {
  const productRef = doc(collection(db, "products"));
  const batch = writeBatch(db);
  batch.set(productRef, { ...catalogFields(data), companyId, catalogVersion: 1, createdAt: serverTimestamp() });
  batch.set(productDetails(productRef), privateFields(data));
  await batch.commit();
  return productRef.id;
};

export const getProductsByCompany = async (companyId, { activeOnly = false } = {}) => {
  const productsRef = collection(db, "products");

  const q = query(
    productsRef,
    where("companyId", "==", companyId),
    ...(activeOnly
      ? [where("isActive", "==", true), where("catalogVersion", "==", 1)]
      : [orderBy("createdAt", "desc")])
  );

  const snapshot = await getDocs(q);

  if (activeOnly) {
    return snapshot.docs
      .map((docItem) => {
        const product = docItem.data();
        return {
          id: docItem.id,
          title: product.title,
          description: product.description,
          categories: product.categories,
          pricing: product.pricing,
          media: product.media,
          createdAt: product.createdAt,
        };
      })
      .sort((a, b) =>
        (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0)
      );
  }

  return snapshot.docs.map((docItem) => ({
    id: docItem.id,
    ...docItem.data(),
  }));
};

export const getProductById = async (productId) => {
  const productRef = doc(db, "products", productId);
  const snapshot = await getDoc(productRef);

  if (!snapshot.exists()) {
    return null;
  }

  const product = snapshot.data();
  if (product.catalogVersion !== 1) return { ...product, id: snapshot.id };

  const { pricingLabel, ...details } = (await getDoc(productDetails(productRef))).data() || {};
  return { ...product, ...details, id: snapshot.id, pricing: { ...product.pricing, label: pricingLabel ?? product.pricing.label } };
};

export const getActiveProductById = async (productId) => {
  const ref = doc(db, "products", productId);
  let snapshot;
  try {
    snapshot = await getDocFromServer(ref);
  } catch (error) {
    if (error.code === "permission-denied") return null;
    throw error;
  }
  if (!snapshot.exists() || snapshot.data().isActive !== true || snapshot.data().catalogVersion !== 1) return null;
  const product = snapshot.data();
  return {
    id: snapshot.id,
    companyId: product.companyId,
    title: product.title,
    pricing: product.pricing,
    media: product.media,
  };
};

export const updateProduct = async (productId, data) => {
  const productRef = doc(db, "products", productId);

  const batch = writeBatch(db);
  batch.update(productRef, catalogFields(data));
  batch.update(productDetails(productRef), privateFields(data));
  await batch.commit();
};

export const deleteProduct = async (productId) => {
  const productRef = doc(db, "products", productId);
  const batch = writeBatch(db);
  batch.delete(productDetails(productRef));
  batch.delete(productRef);
  await batch.commit();
};

export const toggleProductStatus = async (productId, isActive) => {
  const productRef = doc(db, "products", productId);

  await updateDoc(productRef, {
    isActive,
    updatedAt: serverTimestamp(),
  });
};
