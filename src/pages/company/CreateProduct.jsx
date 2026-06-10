import { useMemo, useRef, useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ZodError } from "zod";
import {
  ArrowLeft,
  FloppyDisk,
  Plus,
  X,
} from "@phosphor-icons/react";

import { useAuth } from "../../contexts/AuthContext";
import { useCompany } from "../../hooks/useCompany";
import { createProduct } from "../../services/products/productService";
import { createProductSchema } from "../../schemas/productSchema";
import { handleFirebaseError } from "../../utils/errors/handleFirebaseError";
import { COMPANY_CATEGORIES } from "../../utils/constants/companyCategories";
import { uploadImage } from "../../services/media/cloudinaryService";
import { MEDIA_LIMITS } from "../../utils/constants/mediaLimits";

const inputClass =
  "w-full min-h-[40px] bg-[#242424] border border-[#C39F20]/30 rounded-lg px-3 text-sm text-white outline-none focus:border-[#C39F20]";

export default function CreateProduct() {
  const navigate = useNavigate();
  const { authUser } = useAuth();
  const { company, loadingCompany } = useCompany(authUser?.uid);

  const categoryDropdownRef = useRef(null);

  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [newUnavailableDate, setNewUnavailableDate] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    categories: [],

    pricing: {
      showPrice: true,
      value: "",
      label: "por hora",
    },

    pricingNotes: "",

    media: {
      images: [],
      videos: [],
    },

    imageFiles: [],

    availability: {
      requiresBookingDate: false,
      unavailableDates: [],
    },

    isActive: true,
  });

  const companyCategories = useMemo(() => {
    if (!company?.categories) return [];

    return COMPANY_CATEGORIES
      .filter((category) => company.categories.includes(category.value))
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [company]);

  const availableCategories = useMemo(() => {
    return companyCategories.filter(
      (category) => !formData.categories.includes(category.value)
    );
  }, [companyCategories, formData.categories]);

  const selectedCategories = useMemo(() => {
    return formData.categories.map((categoryValue) => {
      const category = COMPANY_CATEGORIES.find(
        (item) => item.value === categoryValue
      );

      return {
        value: categoryValue,
        label: category?.label || categoryValue,
      };
    });
  }, [formData.categories]);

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

  const handleImageSelection = (event) => {
    const files = Array.from(event.target.files);

    const totalImages =
      formData.imageFiles.length + files.length;

    if (totalImages > MEDIA_LIMITS.maxImages) {
      setError(
        `Máximo de ${MEDIA_LIMITS.maxImages} imagens.`
      );
      return;
    }

    setFormData((prev) => ({
      ...prev,
      imageFiles: [
        ...prev.imageFiles,
        ...files,
      ],
    }));
  };

  const handleRemoveImage = (index) => {
    setFormData((prev) => ({
      ...prev,
      imageFiles: prev.imageFiles.filter(
        (_, currentIndex) =>
          currentIndex !== index
      ),
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      
      if (formData.imageFiles.length === 0) {
        setError("Adicione pelo menos uma imagem.");
        setSaving(false);
        return;
      }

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

        availability: formData.availability,

        isActive: formData.isActive,

        media: {
          images: [],
          videos: [],
        },
      };

      const validatedData =
        createProductSchema.parse(normalizedData);

      const uploadedImages = await Promise.all(
        formData.imageFiles.map((imageFile) =>
          uploadImage(imageFile)
        )
      );

      validatedData.media.images =
        uploadedImages;

      await createProduct(
        authUser.uid,
        validatedData
      );

      navigate("/empresa/produtos");
    } catch (err) {
      console.error(err);

      if (err instanceof ZodError) {
        setError(
          err.issues[0]?.message ||
            "Verifique os dados informados."
        );
        return;
      }

      setError(handleFirebaseError(err));
    } finally {
      setSaving(false);
    }
  };

  if (loadingCompany) {
    return (
      <main className="min-h-screen bg-[#111111] text-white flex items-center justify-center">
        Carregando empresa...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#111111] text-white">
      <header className="h-[56px] border-b border-[#C39F20]/20 bg-[#101010] px-6 flex items-center justify-between">
        <Link
          to="/empresa/produtos"
          className="flex items-center gap-2 text-[#C39F20]"
        >
          <ArrowLeft size={20} />
          Voltar para produtos
        </Link>

        <span className="text-sm text-gray-400">
          Novo produto/serviço
        </span>
      </header>

      <form onSubmit={handleSubmit} className="max-w-6xl mx-auto px-7 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-black">
            Cadastrar produto ou serviço
          </h1>

          <p className="text-gray-400 mt-2">
            Crie um anúncio para ser exibido no perfil da sua empresa.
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
              placeholder="Ex: Buffet completo para casamento"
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
                      Todas as categorias da empresa já foram adicionadas.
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
              placeholder="Descreva o que está incluso, como funciona e detalhes importantes."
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
                placeholder="Ex: 150"
                className={inputClass}
              />
            </FormGroup>
          )}

          <FormGroup label="Rótulo do preço">
            <input
              name="label"
              value={formData.pricing.label}
              onChange={handlePricingChange}
              placeholder={
                formData.pricing.showPrice
                  ? "Ex: por hora, por pessoa, por pacote"
                  : "Ex: Solicite orçamento via WhatsApp"
              }
              className={inputClass}
            />
          </FormGroup>

          <FormGroup label="Observações sobre preço" className="md:col-span-2">
            <textarea
              name="pricingNotes"
              value={formData.pricingNotes}
              onChange={handleChange}
              placeholder="Ex: Valor pode variar conforme número de convidados."
              rows={3}
              className={`${inputClass} h-auto resize-none py-3`}
            />
          </FormGroup>
        </div>

        <SectionTitle title="Imagens" />
        <div className="space-y-4 mb-8">
          <div className="space-y-4">
            <div
              className="
                border-2
                border-dashed
                border-[#C39F20]/40
                rounded-2xl
                p-8
                text-center
                hover:border-[#C39F20]
                transition
              "
            >
              <input
                id="product-images"
                type="file"
                multiple
                accept="image/*"
                onChange={handleImageSelection}
                className="hidden"
              />

              <label
                htmlFor="product-images"
                className="cursor-pointer block"
              >
                <div className="flex flex-col items-center gap-3">
                  <div className="w-14 h-14 rounded-full border border-[#C39F20]/40 flex items-center justify-center">
                    <Plus size={24} />
                  </div>

                  <span className="font-bold text-white">
                    Adicionar imagens
                  </span>

                  <span className="text-sm text-gray-400">
                    Clique para selecionar até 5 imagens
                  </span>

                  <span className="text-xs text-[#C39F20]">
                    {formData.imageFiles.length}/5 imagens
                  </span>
                </div>
              </label>
            </div>
          </div>

          {formData.imageFiles.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {formData.imageFiles.map((file, index) => (
                <div
                  key={index}
                  className="
                    relative
                    overflow-hidden
                    rounded-2xl
                    border
                    border-[#C39F20]/20
                  "
                >
                  <img
                    src={URL.createObjectURL(file)}
                    alt=""
                    className="
                      w-full
                      h-[180px]
                      object-cover
                    "
                  />
                  <button
                    type="button"
                    onClick={() =>
                      handleRemoveImage(index)
                    }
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

              <p className="text-sm text-gray-400 mb-4">
                Informe datas em que este produto ou serviço não poderá ser reservado.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 mb-4">
                <input
                  type="date"
                  value={newUnavailableDate}
                  onChange={(event) => setNewUnavailableDate(event.target.value)}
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
            {saving ? "Salvando..." : "Salvar produto/serviço"}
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