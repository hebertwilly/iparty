import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ZodError } from "zod";
import { ArrowLeft, FloppyDisk, Plus, X } from "@phosphor-icons/react";

import { useAuth } from "../../contexts/AuthContext";
import { useCompany } from "../../hooks/useCompany";
import {
  getProductById,
  updateProduct,
} from "../../services/products/productService";
import { updateProductSchema } from "../../schemas/productSchema";
import { uploadImage } from "../../services/media/cloudinaryService";
import { MEDIA_LIMITS } from "../../utils/constants/mediaLimits";
import { handleFirebaseError } from "../../utils/errors/handleFirebaseError";
import { COMPANY_CATEGORIES } from "../../utils/constants/companyCategories";
import CompanyHeader from "../../components/layout/CompanyHeader";

const inputClass =
  "w-full min-h-[40px] bg-[#242424] border border-[#C39F20]/30 rounded-lg px-3 text-sm text-white outline-none focus:border-[#C39F20]";

export default function EditProduct() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const { authUser } = useAuth();
  const { company, loadingCompany } = useCompany(authUser?.uid);

  const categoryDropdownRef = useRef(null);

  const [formData, setFormData] = useState(null);
  const [loadingProduct, setLoadingProduct] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const [newUnavailableDate, setNewUnavailableDate] = useState("");

  useEffect(() => {
    const loadProduct = async () => {
      try {
        setLoadingProduct(true);
        setError("");

        const product = await getProductById(productId);

        if (!product) {
          setError("Produto não encontrado.");
          return;
        }

        if (product.companyId !== authUser?.uid) {
          setError("Você não tem permissão para editar este produto.");
          return;
        }

        setFormData({
          title: product.title || "",
          description: product.description || "",
          categories: product.categories || [],

          pricing: {
            showPrice: product.pricing?.showPrice ?? true,
            value: product.pricing?.value ?? "",
            label: product.pricing?.label || "por hora",
          },

          pricingNotes: product.pricingNotes || "",

          media: {
            images: product.media?.images || [],
            videos: product.media?.videos || [],
          },

          imageFiles: [],

          availability: {
            requiresBookingDate:
              product.availability?.requiresBookingDate || false,
            unavailableDates:
              product.availability?.unavailableDates || [],
          },

          isActive: product.isActive ?? true,
        });
      } catch (err) {
        console.error(err);
        setError("Não foi possível carregar o produto.");
      } finally {
        setLoadingProduct(false);
      }
    };

    if (authUser?.uid && productId) {
      loadProduct();
    }
  }, [authUser?.uid, productId]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        categoryDropdownRef.current &&
        !categoryDropdownRef.current.contains(event.target)
      ) {
        setShowCategoryDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const companyCategories = useMemo(() => {
    if (!company?.categories) return [];

    return COMPANY_CATEGORIES
      .filter((category) => company.categories.includes(category.value))
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [company]);

  const availableCategories = useMemo(() => {
    if (!formData) return [];

    return companyCategories.filter(
      (category) => !formData.categories.includes(category.value)
    );
  }, [companyCategories, formData]);

  const selectedCategories = useMemo(() => {
    if (!formData) return [];

    return formData.categories.map((categoryValue) => {
      const category = COMPANY_CATEGORIES.find(
        (item) => item.value === categoryValue
      );

      return {
        value: categoryValue,
        label: category?.label || categoryValue,
      };
    });
  }, [formData]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handlePricingChange = (event) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      pricing: {
        ...prev.pricing,
        [name]: value,
      },
    }));
  };

  const handleShowPriceChange = (showPrice) => {
    setFormData((prev) => ({
      ...prev,
      pricing: {
        ...prev.pricing,
        showPrice,
        value: showPrice ? prev.pricing.value : null,
        label: showPrice
          ? prev.pricing.label || "por hora"
          : "Solicite orçamento via WhatsApp",
      },
    }));
  };

  const handleAvailabilityChange = (requiresBookingDate) => {
    setFormData((prev) => ({
      ...prev,
      availability: {
        ...prev.availability,
        requiresBookingDate,
        unavailableDates: requiresBookingDate
          ? prev.availability.unavailableDates
          : [],
      },
    }));
  };

  const handleAddCategory = (categoryValue) => {
    setFormData((prev) => ({
      ...prev,
      categories: [...prev.categories, categoryValue],
    }));

    setShowCategoryDropdown(false);
  };

  const handleRemoveCategory = (categoryValue) => {
    setFormData((prev) => ({
      ...prev,
      categories: prev.categories.filter(
        (category) => category !== categoryValue
      ),
    }));
  };

  const handleImageSelection = (event) => {
    const files = Array.from(event.target.files);

    const totalImages =
      formData.media.images.length + formData.imageFiles.length + files.length;

    if (totalImages > MEDIA_LIMITS.maxImages) {
      setError(`Máximo de ${MEDIA_LIMITS.maxImages} imagens.`);
      return;
    }

    setFormData((prev) => ({
      ...prev,
      imageFiles: [...prev.imageFiles, ...files],
    }));
  };

  const handleRemoveExistingImage = (publicId) => {
    setFormData((prev) => ({
      ...prev,
      media: {
        ...prev.media,
        images: prev.media.images.filter(
          (image) => image.publicId !== publicId
        ),
      },
    }));
  };

  const handleRemoveNewImage = (index) => {
    setFormData((prev) => ({
      ...prev,
      imageFiles: prev.imageFiles.filter(
        (_, currentIndex) => currentIndex !== index
      ),
    }));
  };

  const handleAddUnavailableDate = () => {
    if (!newUnavailableDate) return;

    setFormData((prev) => {
      const alreadyAdded =
        prev.availability.unavailableDates.includes(newUnavailableDate);

      if (alreadyAdded) return prev;

      return {
        ...prev,
        availability: {
          ...prev.availability,
          unavailableDates: [
            ...prev.availability.unavailableDates,
            newUnavailableDate,
          ].sort(),
        },
      };
    });

    setNewUnavailableDate("");
  };

  const handleRemoveUnavailableDate = (date) => {
    setFormData((prev) => ({
      ...prev,
      availability: {
        ...prev.availability,
        unavailableDates: prev.availability.unavailableDates.filter(
          (item) => item !== date
        ),
      },
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");

      const normalizedData = {
        title: formData.title,
        description: formData.description,
        categories: formData.categories,

        pricing: {
          ...formData.pricing,
          value: formData.pricing.showPrice
            ? Number(formData.pricing.value)
            : null,
        },

        pricingNotes: formData.pricingNotes,

        media: {
          images: formData.media.images,
          videos: formData.media.videos,
        },

        availability: formData.availability,

        isActive: formData.isActive,
      };

      const validatedData = updateProductSchema.parse(normalizedData);

      const uploadedImages = await Promise.all(
        formData.imageFiles.map((imageFile) => uploadImage(imageFile))
      );

      validatedData.media.images = [
        ...validatedData.media.images,
        ...uploadedImages,
      ];

      await updateProduct(productId, validatedData);

      navigate("/empresa/produtos");
    } catch (err) {
      console.error(err);

      if (err instanceof ZodError) {
        setError(err.issues[0]?.message || "Verifique os dados informados.");
        return;
      }

      setError(handleFirebaseError(err));
    } finally {
      setSaving(false);
    }
  };

  if (loadingCompany || loadingProduct) {
    return (
      <main className="min-h-screen bg-black text-white">
        <CompanyHeader showSearch={false} />
        <div className="min-h-[calc(100vh-118px)] flex items-center justify-center">
          Carregando produto...
        </div>
      </main>
    );
  }

  if (error && !formData) {
    return (
      <main className="min-h-screen bg-black text-white">
        <CompanyHeader showSearch={false} />
        <div className="min-h-[calc(100vh-118px)] flex items-center justify-center">
          {error}
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-black text-white">
      <CompanyHeader showSearch={false} />

      <form onSubmit={handleSubmit} className="max-w-6xl mx-auto px-7 py-8">
        <Link
          to="/empresa/produtos"
          className="inline-flex items-center gap-2 text-[#C39F20] mb-8"
        >
          <ArrowLeft size={20} />
          Voltar para produtos
        </Link>

        <div className="mb-8">
          <h1 className="text-3xl font-black">Editar produto ou serviço</h1>

          <p className="text-gray-400 mt-2">
            Atualize as informações do anúncio da sua empresa.
          </p>
        </div>

        {error && (
          <div className="mb-5 rounded-lg border border-red-500/40 bg-red-500/10 text-red-400 px-4 py-3 text-sm">
            {error}
          </div>
        )}

        <SectionTitle title="Informações básicas" />

        <div className="space-y-4">
          <FormGroup label="Título">
            <input
              name="title"
              value={formData.title}
              onChange={handleChange}
              className={inputClass}
            />
          </FormGroup>

          <FormGroup label="Categorias">
            <div
              ref={categoryDropdownRef}
              className="relative bg-[#242424] border border-[#C39F20]/30 rounded-lg p-3"
            >
              <div className="flex flex-wrap gap-2">
                {selectedCategories.length > 0 ? (
                  selectedCategories.map((category) => (
                    <button
                      key={category.value}
                      type="button"
                      onClick={() => handleRemoveCategory(category.value)}
                      className="px-3 py-1 rounded-full border border-[#C39F20]/70 text-[#C39F20] text-xs hover:bg-[#C39F20] hover:text-black transition"
                    >
                      {category.label} ×
                    </button>
                  ))
                ) : (
                  <span className="text-sm text-gray-500">
                    Nenhuma categoria selecionada
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => setShowCategoryDropdown((prev) => !prev)}
                  className="px-3 py-1 rounded-full border border-dashed border-[#C39F20]/70 text-[#C39F20] text-xs hover:bg-[#C39F20] hover:text-black transition"
                >
                  + Adicionar
                </button>
              </div>

              {showCategoryDropdown && (
                <div className="absolute left-0 top-[calc(100%+8px)] z-20 w-full max-h-[240px] overflow-y-auto rounded-xl border border-[#C39F20]/40 bg-[#181818] shadow-xl">
                  {availableCategories.length > 0 ? (
                    availableCategories.map((category) => (
                      <button
                        key={category.value}
                        type="button"
                        onClick={() => handleAddCategory(category.value)}
                        className="w-full text-left px-4 py-3 text-sm text-gray-200 hover:bg-[#C39F20] hover:text-black transition"
                      >
                        {category.label}
                      </button>
                    ))
                  ) : (
                    <p className="px-4 py-3 text-sm text-gray-500">
                      Todas as categorias disponíveis já foram adicionadas.
                    </p>
                  )}
                </div>
              )}
            </div>
          </FormGroup>

          <FormGroup label="Descrição">
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={5}
              className={`${inputClass} h-auto resize-none py-3`}
            />
          </FormGroup>
        </div>

        <SectionTitle title="Preço" />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormGroup label="Exibir preço?">
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => handleShowPriceChange(true)}
                className={`flex-1 h-[42px] rounded-lg border text-sm font-bold transition ${
                  formData.pricing.showPrice
                    ? "bg-[#C39F20] text-black border-[#C39F20]"
                    : "border-[#C39F20]/30 text-[#C39F20]"
                }`}
              >
                Sim
              </button>

              <button
                type="button"
                onClick={() => handleShowPriceChange(false)}
                className={`flex-1 h-[42px] rounded-lg border text-sm font-bold transition ${
                  !formData.pricing.showPrice
                    ? "bg-[#C39F20] text-black border-[#C39F20]"
                    : "border-[#C39F20]/30 text-[#C39F20]"
                }`}
              >
                Não
              </button>
            </div>
          </FormGroup>

          {formData.pricing.showPrice && (
            <FormGroup label="Valor">
              <input
                name="value"
                type="number"
                min="0"
                step="0.01"
                value={formData.pricing.value}
                onChange={handlePricingChange}
                className={inputClass}
              />
            </FormGroup>
          )}

          <FormGroup label="Rótulo do preço">
            <input
              name="label"
              value={formData.pricing.label}
              onChange={handlePricingChange}
              className={inputClass}
            />
          </FormGroup>

          <FormGroup label="Observações sobre preço" className="md:col-span-2">
            <textarea
              name="pricingNotes"
              value={formData.pricingNotes}
              onChange={handleChange}
              rows={3}
              className={`${inputClass} h-auto resize-none py-3`}
            />
          </FormGroup>
        </div>

        <SectionTitle title="Imagens" />

        <div className="space-y-4 mb-8">
          <div className="border-2 border-dashed border-[#C39F20]/40 rounded-2xl p-8 text-center hover:border-[#C39F20] transition">
            <input
              id="edit-product-images"
              type="file"
              multiple
              accept="image/*"
              onChange={handleImageSelection}
              className="hidden"
            />

            <label htmlFor="edit-product-images" className="cursor-pointer block">
              <div className="flex flex-col items-center gap-3">
                <div className="w-14 h-14 rounded-full border border-[#C39F20]/40 flex items-center justify-center">
                  <Plus size={24} />
                </div>

                <span className="font-bold text-white">Adicionar imagens</span>

                <span className="text-sm text-gray-400">
                  Clique para selecionar até {MEDIA_LIMITS.maxImages} imagens
                </span>

                <span className="text-xs text-[#C39F20]">
                  {formData.media.images.length + formData.imageFiles.length}/
                  {MEDIA_LIMITS.maxImages} imagens
                </span>
              </div>
            </label>
          </div>

          {(formData.media.images.length > 0 ||
            formData.imageFiles.length > 0) && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {formData.media.images.map((image) => (
                <div
                  key={image.publicId}
                  className="relative overflow-hidden rounded-2xl border border-[#C39F20]/20"
                >
                  <img
                    src={image.url}
                    alt=""
                    className="w-full h-[180px] object-cover"
                  />

                  <button
                    type="button"
                    onClick={() => handleRemoveExistingImage(image.publicId)}
                    className="absolute top-2 right-2 w-8 h-8 rounded-full bg-red-500 text-white font-bold hover:bg-red-600 transition"
                  >
                    ×
                  </button>
                </div>
              ))}

              {formData.imageFiles.map((file, index) => (
                <div
                  key={`${file.name}-${index}`}
                  className="relative overflow-hidden rounded-2xl border border-[#C39F20]/20"
                >
                  <img
                    src={URL.createObjectURL(file)}
                    alt=""
                    className="w-full h-[180px] object-cover"
                  />

                  <button
                    type="button"
                    onClick={() => handleRemoveNewImage(index)}
                    className="absolute top-2 right-2 w-8 h-8 rounded-full bg-red-500 text-white font-bold hover:bg-red-600 transition"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <SectionTitle title="Disponibilidade" />

        <div className="space-y-4">
          <FormGroup label="Precisa de data de reserva?">
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => handleAvailabilityChange(true)}
                className={`flex-1 h-[42px] rounded-lg border text-sm font-bold transition ${
                  formData.availability.requiresBookingDate
                    ? "bg-[#C39F20] text-black border-[#C39F20]"
                    : "border-[#C39F20]/30 text-[#C39F20]"
                }`}
              >
                Sim
              </button>

              <button
                type="button"
                onClick={() => handleAvailabilityChange(false)}
                className={`flex-1 h-[42px] rounded-lg border text-sm font-bold transition ${
                  !formData.availability.requiresBookingDate
                    ? "bg-[#C39F20] text-black border-[#C39F20]"
                    : "border-[#C39F20]/30 text-[#C39F20]"
                }`}
              >
                Não
              </button>
            </div>
          </FormGroup>

          {formData.availability.requiresBookingDate && (
            <div className="bg-[#181818] border border-white/10 rounded-2xl p-5">
              <h3 className="font-bold mb-2">Datas indisponíveis</h3>

              <div className="flex flex-col sm:flex-row gap-3 mb-4">
                <input
                  type="date"
                  value={newUnavailableDate}
                  onChange={(event) =>
                    setNewUnavailableDate(event.target.value)
                  }
                  className={inputClass}
                />

                <button
                  type="button"
                  onClick={handleAddUnavailableDate}
                  className="px-5 py-2 rounded-lg bg-[#C39F20] text-black font-bold flex items-center justify-center gap-2"
                >
                  <Plus size={18} />
                  Adicionar data
                </button>
              </div>

              {formData.availability.unavailableDates.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {formData.availability.unavailableDates.map((date) => (
                    <button
                      key={date}
                      type="button"
                      onClick={() => handleRemoveUnavailableDate(date)}
                      className="px-3 py-1 rounded-full border border-[#C39F20]/70 text-[#C39F20] text-xs hover:bg-[#C39F20] hover:text-black transition flex items-center gap-1"
                    >
                      {date}
                      <X size={12} />
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">
                  Nenhuma data indisponível adicionada.
                </p>
              )}
            </div>
          )}
        </div>

        <SectionTitle title="Status" />

        <FormGroup label="Produto/serviço ativo?">
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() =>
                setFormData((prev) => ({ ...prev, isActive: true }))
              }
              className={`flex-1 h-[42px] rounded-lg border text-sm font-bold transition ${
                formData.isActive
                  ? "bg-[#C39F20] text-black border-[#C39F20]"
                  : "border-[#C39F20]/30 text-[#C39F20]"
              }`}
            >
              Ativo
            </button>

            <button
              type="button"
              onClick={() =>
                setFormData((prev) => ({ ...prev, isActive: false }))
              }
              className={`flex-1 h-[42px] rounded-lg border text-sm font-bold transition ${
                !formData.isActive
                  ? "bg-[#C39F20] text-black border-[#C39F20]"
                  : "border-[#C39F20]/30 text-[#C39F20]"
              }`}
            >
              Inativo
            </button>
          </div>
        </FormGroup>

        <div className="border-t border-[#C39F20]/20 mt-8 pt-5 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-7 py-3 rounded-lg bg-[#D4AF37] text-black font-bold flex items-center gap-2 disabled:opacity-50"
          >
            <FloppyDisk size={18} />
            {saving ? "Salvando..." : "Salvar alterações"}
          </button>
        </div>
      </form>
    </main>
  );
}

function SectionTitle({ title }) {
  return (
    <div className="flex items-center gap-4 mt-7 mb-4">
      <span className="text-[#C39F20] uppercase tracking-[0.2em] text-xs">
        {title}
      </span>
      <div className="h-px flex-1 bg-[#C39F20]/20" />
    </div>
  );
}

function FormGroup({ label, children, className = "" }) {
  return (
    <label className={`block ${className}`}>
      <span className="block text-xs text-gray-500 mb-2">{label}</span>
      {children}
    </label>
  );
}