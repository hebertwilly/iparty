import { getActiveCompanyById } from "../companies/companyService";
import { getActiveProductById } from "../products/productService";
import { resolveCartGroupWith, resolveCartWith } from "../../utils/cart";

export async function resolveCartGroup(items) {
  return resolveCartGroupWith(items, getActiveCompanyById, getActiveProductById);
}

export async function resolveCart(items) {
  return resolveCartWith(items, getActiveCompanyById, getActiveProductById);
}
