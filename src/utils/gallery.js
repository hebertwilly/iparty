import { getMediaUrl } from "./mediaUrl.js";
const imageTime = image => {
  const value = image?.createdAt;
  if (typeof value === "string") {
    const time = Date.parse(value);
    return Number.isNaN(time) ? null : time;
  }
  return value?.toMillis?.() ?? null;
};
export function sortGallery(images) {
  return (Array.isArray(images) ? images : [])
    .map((image, index) => ({ image, index, time: imageTime(image) }))
    .filter(({ image }) => getMediaUrl(image))
    .sort((a,b) => a.time !== null && b.time !== null ? b.time - a.time || b.index - a.index : a.time !== null ? -1 : b.time !== null ? 1 : b.index-a.index)
    .map(({image})=>image);
}

export function removeGalleryImage(images, key) {
  if (typeof key !== "string" || !key) throw new Error("Imagem inválida.");
  const index = images.findIndex(image => image?.publicId === key || getMediaUrl(image) === key);
  return index < 0 ? images : images.filter((_,position) => position !== index);
}
