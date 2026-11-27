export const CART_STORAGE_KEY = "iparty-cart-v1";
export const MAX_QUANTITY = 99;

const validId = (value) => typeof value === "string" && value.length > 0 && value.length <= 200 && !value.includes("/");

export function sanitizeCart(value) {
  if (!Array.isArray(value)) return [];
  const seen = new Set();
  return value.flatMap((item) => {
    if (!validId(item?.companyId) || !validId(item?.productId)) return [];
    const quantity = Number(item.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) return [];
    const key = `${item.companyId}\0${item.productId}`;
    if (seen.has(key)) return [];
    seen.add(key);
    return [{ companyId: item.companyId, productId: item.productId, quantity }];
  }).slice(0, 100);
}

export function addCartItem(items, companyId, productId) {
  if (!validId(companyId) || !validId(productId)) return items;
  const found = items.find((item) => item.companyId === companyId && item.productId === productId);
  if (found) return items.map((item) => item === found
    ? { ...item, quantity: Math.min(MAX_QUANTITY, item.quantity + 1) }
    : item);
  return items.length < 100 ? [...items, { companyId, productId, quantity: 1 }] : items;
}

export function updateCartItem(items, companyId, productId, quantity) {
  const next = Number(quantity);
  if (!Number.isInteger(next)) return items;
  if (next <= 0) return items.filter((item) => item.companyId !== companyId || item.productId !== productId);
  return items.map((item) => item.companyId === companyId && item.productId === productId
    ? { ...item, quantity: Math.min(MAX_QUANTITY, next) }
    : item);
}

export function normalizeWhatsapp(value) {
  const digits = String(value || "").replace(/\D/g, "");
  const local = digits.startsWith("55") && (digits.length === 12 || digits.length === 13)
    ? digits.slice(2) : digits;
  return /^(?:[1-9][0-9])(?:[2-5][0-9]{7}|9[0-9]{8})$/.test(local) ? `55${local}` : null;
}

export function buildWhatsappMessage(company, items, origin) {
  const lines = [
    `Olá, ${company.companyName}! Encontrei sua empresa no IParty e gostaria de solicitar um orçamento para:`,
    "",
    ...items.map(({ product, quantity }) => `• ${quantity}× ${product.title}`),
    "",
    `Perfil: ${origin}/empresas/${encodeURIComponent(company.slug)}`,
    "Podemos conversar sobre disponibilidade e valores?",
  ];
  return lines.join("\n");
}

export function buildWhatsappUrl(company, items, origin) {
  const number = normalizeWhatsapp(company.contactWhatsapp);
  if (!number || !company.slug || !items.length) return null;
  return `https://wa.me/${number}?text=${encodeURIComponent(buildWhatsappMessage(company, items, origin))}`;
}

export async function resolveCartGroupWith(items, fetchCompany, fetchProduct) {
  if (!items.length) return null;
  const companyId = items[0].companyId;
  const company = await fetchCompany(companyId);
  const products = await Promise.all(items.map((item) => fetchProduct(item.productId)));
  const lines = items.map((item, index) => ({
    ...item,
    product: company && products[index]?.companyId === companyId ? products[index] : null,
  }));
  return {
    companyId,
    company,
    lines,
    available: lines.filter((line) => line.product),
    unavailable: lines.filter((line) => !line.product),
  };
}

export async function resolveCartWith(items, fetchCompany, fetchProduct) {
  const groups = new Map();
  for (const item of items) {
    if (!groups.has(item.companyId)) groups.set(item.companyId, []);
    groups.get(item.companyId).push(item);
  }
  return Promise.all([...groups.values()].map((group) =>
    resolveCartGroupWith(group, fetchCompany, fetchProduct)));
}
