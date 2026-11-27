import { isDeepStrictEqual } from "node:util";
import { Timestamp } from "firebase-admin/firestore";
import { COMPANY_CATEGORIES } from "../src/utils/constants/companyCategories.js";
import { normalizeWhatsapp } from "../src/utils/cart.js";
import { sortGallery } from "../src/utils/gallery.js";
import { getMediaUrl } from "../src/utils/mediaUrl.js";

const categories = COMPANY_CATEGORIES.map(({ value }) => value);
const text = (value, max, min = 0) => typeof value === "string" && value.length >= min && value.length <= max;
const url = (value) => text(value, 2048) && /^https?:\/\/[^|\s]+$/.test(value);
const only = (value, keys) => value && Object.keys(value).every(key => keys.includes(key));
const validCategories = (value) => Array.isArray(value) && value.length > 0 && value.length <= 32
  && value.every(category => categories.includes(category));
const validUrls = (value, max) => Array.isArray(value) && value.length <= max && value.every(url);
const validTimes = (data) => data.createdAt instanceof Timestamp && data.updatedAt instanceof Timestamp;
const requireValid = (ok, path, field) => {
  if (!ok) throw new Error(path + ": revise " + field);
};
const keepLegacy = (record, excluded) => Object.fromEntries(
  Object.entries(record).filter(([key]) => !excluded.includes(key))
);
const optionalText = value => value ?? "";
const times = data => ({
  createdAt: data.createdAt ?? data.updatedAt,
  updatedAt: data.updatedAt ?? data.createdAt,
});

export function prepareCompany(id, data, existingPrivate) {
  const path = "companies/" + id;
  const migrated = data.catalogVersion === 1;
  if (!migrated) requireValid(data.catalogVersion == null && !existingPrivate, path, "versão ou documento privado preexistente");
  const address = data.address || {};
  const publicData = {
    uid: data.uid, ownerId: data.ownerId, catalogVersion: 1,
    companyName: data.companyName,
    slug: data.slug || "empresa~" + id,
    whatsapp: migrated ? data.whatsapp : normalizeWhatsapp(data.whatsapp) || "",
    categories: data.categories,
    address: { city: address.city, state: address.state },
    description: optionalText(data.description), instagram: optionalText(data.instagram),
    website: optionalText(data.website),
    logoUrl: getMediaUrl(data.logoUrl), coverImageUrl: getMediaUrl(data.coverImageUrl),
    gallery: migrated ? data.gallery : sortGallery(data.gallery).reverse().map(getMediaUrl),
    isActive: data.isActive,
    ...times(data),
  };
  requireValid(data.ownerId === id && data.uid === id, path, "vínculo com o proprietário");
  requireValid(text(publicData.companyName, 120, 2) && validCategories(publicData.categories)
    && typeof publicData.isActive === "boolean" && validTimes(publicData), path, "nome, categorias, estado ou timestamps");
  requireValid(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(publicData.slug) || publicData.slug === "empresa~" + id,
    path, "slug");
  requireValid(text(address.city, 120) && text(address.state, 2)
    && /^[0-9+(). -]{0,24}$/.test(publicData.whatsapp)
    && text(publicData.description, 1000) && text(publicData.instagram, 500) && text(publicData.website, 500),
    path, "localização ou campos públicos");
  requireValid((publicData.logoUrl === "" || url(publicData.logoUrl))
    && (publicData.coverImageUrl === "" || url(publicData.coverImageUrl)) && validUrls(publicData.gallery, 30),
    path, "imagens públicas");
  const legacy = keepLegacy(data, [
    "uid", "ownerId", "companyName", "slug", "categories", "description", "instagram", "website",
    "isActive", "createdAt", "updatedAt", "cnpj", "email", "phone", "address", "metrics", "ratingAverage", "totalReviews",
  ]);
  const privateData = migrated ? existingPrivate : {
    cnpj: optionalText(data.cnpj), email: optionalText(data.email), phone: optionalText(data.phone),
    address: { ...address, zipCode: optionalText(address.zipCode), street: optionalText(address.street),
      number: optionalText(address.number), neighborhood: optionalText(address.neighborhood) },
    ...(data.metrics === undefined ? {} : { metrics: data.metrics }),
    ...(data.ratingAverage === undefined ? {} : { ratingAverage: data.ratingAverage }),
    ...(data.totalReviews === undefined ? {} : { totalReviews: data.totalReviews }),
    updatedAt: publicData.updatedAt, legacy,
  };
  const privateAddress = privateData?.address;
  requireValid(privateData && text(privateData.cnpj, 24) && text(privateData.email, 254) && text(privateData.phone, 24)
    && privateData.updatedAt instanceof Timestamp
    && only(privateAddress, ["zipCode", "street", "number", "neighborhood", "city", "state", "country"])
    && privateAddress.city === address.city && privateAddress.state === address.state
    && text(privateAddress.zipCode, 12) && text(privateAddress.street, 180)
    && text(privateAddress.number, 32) && text(privateAddress.neighborhood, 120)
    && (privateAddress.country === undefined || text(privateAddress.country, 60)),
    path, "dados administrativos ou endereço");
  requireValid(!migrated || isDeepStrictEqual(data, publicData), path, "documento marcado contém formato diferente do catálogo");
  return { publicData, privateData, migrated };
}

export function prepareProduct(id, data, existingPrivate) {
  const path = "products/" + id;
  const migrated = data.catalogVersion === 1;
  if (!migrated) requireValid(data.catalogVersion == null && !existingPrivate, path, "versão ou documento privado preexistente");
  const pricing = data.pricing || {};
  const publicData = {
    companyId: data.companyId, catalogVersion: 1,
    title: data.title, description: data.description, categories: data.categories,
    pricing: { showPrice: pricing.showPrice, value: pricing.showPrice ? pricing.value : null,
      label: pricing.showPrice ? optionalText(pricing.label) : "" },
    media: migrated ? data.media : {
      images: (data.media?.images || []).map(getMediaUrl), videos: (data.media?.videos || []).map(getMediaUrl),
    },
    isActive: data.isActive,
    ...times(data),
  };
  requireValid(text(data.companyId, 200, 1) && !data.companyId.includes("/") && text(data.title, 200, 3)
    && text(data.description, 5000, 10) && validCategories(data.categories)
    && typeof data.isActive === "boolean" && validTimes(publicData), path, "vínculo ou campos do produto");
  requireValid(typeof pricing.showPrice === "boolean" && text(publicData.pricing.label, 120)
    && (!pricing.showPrice || (Number.isFinite(pricing.value) && pricing.value > 0)), path, "preço");
  requireValid(only(publicData.media, ["images", "videos"]) && validUrls(publicData.media.images, 5)
    && validUrls(publicData.media.videos, 2), path, "mídia");
  const availability = data.availability || {};
  const privateData = migrated ? existingPrivate : {
    pricingNotes: optionalText(data.pricingNotes), pricingLabel: optionalText(pricing.label),
    availability: {
      requiresBookingDate: availability.requiresBookingDate ?? false,
      unavailableDates: availability.unavailableDates ?? [],
    },
    updatedAt: publicData.updatedAt,
    legacy: keepLegacy(data, [
      "companyId", "title", "description", "categories", "pricingNotes", "isActive", "createdAt", "updatedAt",
    ]),
  };
  requireValid(privateData && text(privateData.pricingNotes, 1000) && text(privateData.pricingLabel, 120)
    && privateData.updatedAt instanceof Timestamp
    && only(privateData.availability, ["requiresBookingDate", "unavailableDates"])
    && typeof privateData.availability.requiresBookingDate === "boolean" && Array.isArray(privateData.availability.unavailableDates)
    && privateData.availability.unavailableDates.length <= 366, path, "observações ou agenda");
  requireValid(!migrated || isDeepStrictEqual(data, publicData), path, "documento marcado contém formato diferente do catálogo");
  return { publicData, privateData, migrated };
}

export async function planCatalogMigration(db) {
  const [companies, products] = await Promise.all([
    db.collection("companies").get(),
    db.collection("products").get(),
  ]);
  const slugs = new Set();
  const companyIds = new Set();
  const changes = [];

  for (const company of companies.docs) {
    const privateRef = company.ref.collection("private").doc("profile");
    const [details, user] = await Promise.all([
      privateRef.get(),
      db.collection("users").doc(company.id).get(),
    ]);
    const prepared = prepareCompany(company.id, company.data(), details.data());
    requireValid(user.data()?.role === "company", company.ref.path, "perfil empresarial em users");
    requireValid(!slugs.has(prepared.publicData.slug), company.ref.path, "slug duplicado");
    slugs.add(prepared.publicData.slug);
    companyIds.add(company.id);
    if (!prepared.migrated) changes.push({ source: company, privateRef, ...prepared });
  }

  for (const product of products.docs) {
    const privateRef = product.ref.collection("private").doc("details");
    const prepared = prepareProduct(product.id, product.data(), (await privateRef.get()).data());
    requireValid(companyIds.has(prepared.publicData.companyId), product.ref.path, "empresa ausente");
    if (!prepared.migrated) changes.push({ source: product, privateRef, ...prepared });
  }
  return changes;
}

export async function applyCatalogMigration(db, changes) {
  for (const { source, privateRef, publicData, privateData } of changes) {
    await db.runTransaction(async transaction => {
      const current = await transaction.get(source.ref);
      requireValid(current.updateTime?.isEqual(source.updateTime), source.ref.path, "alteração após o inventário");
      transaction.create(privateRef, privateData);
      transaction.set(source.ref, publicData);
    });
  }
}
