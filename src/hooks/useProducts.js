import { useCallback, useEffect, useRef, useState } from "react";

import {
  deleteProduct,
  getProductsByCompany,
  toggleProductStatus,
} from "../services/products/productService";

export function useProducts(companyId) {
  const [result, setResult] = useState(null);
  const ownerRef = useRef(companyId);
  useEffect(() => { ownerRef.current = companyId; }, [companyId]);
  const products = result?.key === companyId ? result.data : [];
  const loadingProducts = !!companyId && result?.key !== companyId;
  const productsError = result?.key === companyId ? result.error : "";
  const loadProducts = useCallback(async () => {
    if (!companyId) return;
    try {
      const data = await getProductsByCompany(companyId);
      if (ownerRef.current === companyId) setResult({ key: companyId, data, error: "" });
    } catch (error) {
      console.error(error.code);
      if (ownerRef.current === companyId) setResult({ key: companyId, data: [], error: "Não foi possível carregar os produtos e serviços." });
    }
  }, [companyId]);

  const changeProductStatus = async (productId, isActive) => {
    await toggleProductStatus(productId, isActive);
    await loadProducts();
  };

  const removeProduct = async (productId) => {
    await deleteProduct(productId);
    await loadProducts();
  };

  useEffect(() => {
    let cancelled = false;
    if (!companyId) return;
    getProductsByCompany(companyId).then(data => {
      if (!cancelled) setResult({ key: companyId, data, error: "" });
    }).catch(error => {
      console.error(error.code);
      if (!cancelled) setResult({ key: companyId, data: [], error: "Não foi possível carregar os produtos e serviços." });
    });
    return () => { cancelled = true; };
  }, [companyId]);

  return {
    products,
    loadingProducts,
    productsError,
    refreshProducts: loadProducts,
    changeProductStatus,
    removeProduct,
  };
}