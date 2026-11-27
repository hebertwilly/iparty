import { useCallback, useEffect, useRef, useState } from "react";

import {
  getCompanyById,
  updateCompany,
  updateCompanyCover,
  updateCompanyLogo,
  addCompanyGalleryImages,
  removeCompanyGalleryImage,
} from "../services/companies/companyService";

export function useCompany(uid) {
  const [result, setResult] = useState(null);
  const ownerRef = useRef(uid);
  useEffect(() => { ownerRef.current = uid; }, [uid]);
  const company = result?.key === uid ? result.data : null;
  const loadingCompany = !!uid && result?.key !== uid;
  const companyError = result?.key === uid ? result.error : "";
  const loadCompany = useCallback(async () => {
    if (!uid) return;
    try {
      const data = await getCompanyById(uid);
      if (ownerRef.current === uid) setResult({ key: uid, data, error: "" });
    } catch (error) {
      console.error(error.code);
      if (ownerRef.current === uid) setResult({ key: uid, data: null, error: "Não foi possível carregar os dados da empresa." });
    }
  }, [uid]);

  const saveCompany = async (data) => {
    await updateCompany(uid, data);
    await loadCompany();
  };

  const saveCompanyCover = async (coverImageUrl) => {
    await updateCompanyCover(uid, coverImageUrl);
    await loadCompany();
  };

  const saveCompanyLogo = async (logoUrl) => {
    await updateCompanyLogo(uid, logoUrl);
    await loadCompany();
  };

  const saveGalleryImages = async (images) => {
    await addCompanyGalleryImages(uid, images);
    await loadCompany();
  };

  const deleteGalleryImage = async (publicId) => {
    await removeCompanyGalleryImage(uid, publicId);
    await loadCompany();
  };

  useEffect(() => {
    let cancelled = false;
    if (!uid) return;
    getCompanyById(uid).then(data => {
      if (!cancelled) setResult({ key: uid, data, error: "" });
    }).catch(error => {
      console.error(error.code);
      if (!cancelled) setResult({ key: uid, data: null, error: "Não foi possível carregar os dados da empresa." });
    });
    return () => { cancelled = true; };
  }, [uid]);

  return {
    company,
    loadingCompany,
    companyError,
    saveCompany,
    refreshCompany: loadCompany,
    saveCompanyCover,
    saveCompanyLogo,
    saveGalleryImages,
    deleteGalleryImage,
  };
}