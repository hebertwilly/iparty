import ConfirmDialog from "../../components/common/ConfirmDialog";
import { getMediaUrl } from "../../utils/mediaUrl";
import { useState } from "react";
import { Eye, Plus, Trash } from "@phosphor-icons/react";

import { useAuth } from "../../hooks/useAuth";
import { useCompany } from "../../hooks/useCompany";
import { uploadImage } from "../../services/media/cloudinaryService";
import { MEDIA_LIMITS } from "../../utils/constants/mediaLimits";
import CompanyHeader from "../../components/layout/CompanyHeader";

export default function CompanyGallery() {
  const { authUser } = useAuth();

  const {
    company,
    loadingCompany,
    companyError,
    saveGalleryImages,
    deleteGalleryImage,
  } = useCompany(authUser?.uid);

  const [deleteKey, setDeleteKey] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const gallery = Array.isArray(company?.gallery) ? company.gallery.filter(getMediaUrl) : [];

  const handleImageSelection = async (event) => {
    const files = Array.from(event.target.files);

    if (files.length === 0) return;

    const totalImages = gallery.length + files.length;

    if (totalImages > 30) {
      setError("A galeria pode ter no máximo 30 imagens.");
      return;
    }

    try {
      setUploading(true);
      setError("");

      const uploadedImages = await Promise.all(
        files.map(async (file) => {
          const sizeMB = file.size / 1024 / 1024;

          if (sizeMB > MEDIA_LIMITS.maxImageSizeMB) {
            throw new Error(
              `Cada imagem deve ter no máximo ${MEDIA_LIMITS.maxImageSizeMB}MB.`
            );
          }

          const uploaded = await uploadImage(file);

          return {
            ...uploaded,
            createdAt: new Date().toISOString(),
          };
        })
      );

      await saveGalleryImages(uploadedImages);

      event.target.value = "";
    } catch (err) {
      console.error(err);
      setError(err.message || "Não foi possível enviar as imagens.");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = key => setDeleteKey(key);
  const confirmDelete = async () => {
    setDeleting(true); setError("");
    try { await deleteGalleryImage(deleteKey); setDeleteKey(null); }
    catch { setError("Não foi possível remover a imagem."); }
    finally { setDeleting(false); }
  };

  if (loadingCompany) {
    return (
      <main className="min-h-screen bg-black text-white">
        <CompanyHeader showSearch={false} />
        <div className="min-h-[calc(100vh-118px)] flex items-center justify-center">
          Carregando galeria...
        </div>
      </main>
    );
  }

  if (companyError) {
    return (
      <main className="min-h-screen bg-black text-white">
        <CompanyHeader showSearch={false} />
        <div className="min-h-[calc(100vh-118px)] flex items-center justify-center">
          {companyError}
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-black text-white">
      <CompanyHeader showSearch={false} />

      <section className="max-w-6xl mx-auto px-6 py-10">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5 mb-8">
          <div>
            <h1 className="text-3xl font-black">Galeria</h1>

            <p className="text-gray-400 mt-2">
              Mostre fotos dos eventos, trabalhos e experiências realizadas pela sua empresa.
            </p>

            <p className="text-sm text-[#C39F20] mt-2">
              {gallery.length}/30 imagens
            </p>
          </div>

          <div>
            <input
              id="gallery-upload"
              type="file"
              multiple
              accept="image/*"
              onChange={handleImageSelection}
              className="hidden"
            />

            <label
              htmlFor="gallery-upload"
              className="inline-flex items-center justify-center gap-2 bg-[#C39F20] text-black font-bold px-5 py-3 rounded-xl cursor-pointer hover:opacity-90 transition"
            >
              <Plus size={18} />
              {uploading ? "Enviando..." : "Adicionar fotos"}
            </label>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-lg border border-red-500/40 bg-red-500/10 text-red-400 px-4 py-3 text-sm">
            {error}
          </div>
        )}

        {gallery.length === 0 ? (
          <div className="border border-white/10 rounded-2xl p-10 text-center">
            <h2 className="text-xl font-bold mb-3">
              Nenhuma imagem na galeria
            </h2>

            <p className="text-gray-400 mb-6">
              Adicione fotos dos eventos realizados pela sua empresa.
            </p>

            <label
              htmlFor="gallery-upload"
              className="inline-flex items-center gap-2 bg-[#C39F20] text-black font-bold px-5 py-3 rounded-xl cursor-pointer"
            >
              <Plus size={18} />
              Adicionar fotos
            </label>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
            {gallery.map((image) => (
              <GalleryItem
                key={image.publicId || getMediaUrl(image)}
                image={image}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </section>
      <ConfirmDialog open={deleteKey !== null} busy={deleting} title="Remover imagem da galeria?" message="A imagem será desvinculada da galeria da empresa. Deseja continuar?" onCancel={() => setDeleteKey(null)} onConfirm={confirmDelete} />
    </main>
  );
}

function GalleryItem({ image, onDelete }) {
  return (
    <div className="group relative aspect-square overflow-hidden bg-[#181818]">
      <img
        src={getMediaUrl(image)}
        alt="Imagem da galeria"
        className="w-full h-full object-cover transition group-hover:scale-105"
      />

      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/60 transition flex items-center justify-center gap-3 opacity-100 sm:opacity-0 group-hover:opacity-100 focus-within:opacity-100">
        <a
          href={getMediaUrl(image)}
          target="_blank"
          rel="noreferrer"
          className="w-10 h-10 rounded-full bg-black/70 border border-[#C39F20]/40 text-[#C39F20] flex items-center justify-center"
          title="Visualizar"
        >
          <Eye size={18} />
        </a>

        <button
          type="button"
          onClick={() => onDelete(image.publicId || getMediaUrl(image))}
          className="w-10 h-10 rounded-full bg-black/70 border border-red-500/40 text-red-400 flex items-center justify-center cursor-pointer"
          title="Excluir"
        >
          <Trash size={18} />
        </button>
      </div>
    </div>
  );
}