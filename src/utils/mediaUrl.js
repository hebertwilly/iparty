export const getMediaUrl = (media) =>
  typeof media === "string" ? media : media?.url || "";
