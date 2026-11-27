const emulated = import.meta.env.DEV && import.meta.env.VITE_USE_EMULATORS === "true";
const realTestMedia = emulated && import.meta.env.VITE_EMULATOR_REAL_MEDIA === "true";
const simulated = emulated && !realTestMedia;
const CLOUD_NAME =
  import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;

const UPLOAD_PRESET =
  import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

export async function uploadImage(file) {
  if (!file || !["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type)) throw new Error("Selecione uma imagem JPG, PNG, WebP ou GIF.");
  if (file.size > 5 * 1024 * 1024) throw new Error("Cada imagem deve ter no máximo 5MB.");
  if (realTestMedia && CLOUD_NAME !== import.meta.env.VITE_CLOUDINARY_TEST_CLOUD_NAME) throw new Error("Ambiente de teste Cloudinary não confirmado.");
  if (!simulated && (!CLOUD_NAME || !UPLOAD_PRESET)) throw new Error("O envio de imagens não está configurado.");
  const formData = new FormData();

  formData.append("file", file);
  formData.append("upload_preset", simulated ? "iparty-demo" : UPLOAD_PRESET);

  if (realTestMedia) {
    formData.append("asset_folder", "iparty/validacao-2026-11-16");
    formData.append("tags", "iparty-validation-2026-11-16");
    formData.append("context", "iparty_test=2026-11-16");
  }
  const response = await fetch(
    simulated ? "http://127.0.0.1:4010/cloudinary/v1_1/demo/image/upload" : `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
    {
      method: "POST",
      body: formData,
      signal: AbortSignal.timeout(20000),
    }
  );

  let data;
  try { data = await response.json(); }
  catch { throw new Error("O serviço de imagens retornou uma resposta inválida. Tente novamente."); }

  if (!response.ok) {
    throw new Error(
      data.error?.message ||
      "Erro ao enviar imagem."
    );
  }

  if (typeof data.secure_url !== "string" || typeof data.public_id !== "string" || !data.public_id ||
      !(data.secure_url.startsWith("https://") || (emulated && data.secure_url.startsWith("http://127.0.0.1:5173/")))) {
    throw new Error("O serviço de imagens não confirmou o envio. Tente novamente.");
  }
  if (realTestMedia) console.info("IParty test upload", JSON.stringify({ publicId: data.public_id, url: data.secure_url, assetFolder: data.asset_folder, format: data.format, bytes: data.bytes }));
  return {
    url: data.secure_url,
    publicId: data.public_id,
  };
}