import { useEffect, useState } from "react";

import {
  getCompanyById,
  updateCompany,
  updateCompanyCover,
  updateCompanyLogo,
  addCompanyGalleryImages,
  removeCompanyGalleryImage,
} from "../services/companies/companyService";

export function useCompany(uid) {
  const [company, setCompany] = useState(null);
  const [loadingCompany, setLoadingCompany] = useState(true);
  const [companyError, setCompanyError] = useState("");

  const loadCompany = async () => {
    try {
      setCompanyError("");
      setLoadingCompany(true);

      const data = await getCompanyById(uid);

      setCompany(data);
    } catch (error) {
      console.error(error);
      setCompanyError("Não foi possível carregar os dados da empresa.");
    } finally {
      setLoadingCompany(false);
    }
  };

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
    if (!uid) {
      setLoadingCompany(false);
      return;
    }

    loadCompany();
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