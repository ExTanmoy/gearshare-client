export async function uploadImageFile(file: File, name?: string): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Please select a valid image file (PNG, JPG, WebP, GIF).");
  }
  if (file.size > 7 * 1024 * 1024) {
    throw new Error("Image must be smaller than 7MB.");
  }

  const formData = new FormData();
  formData.append("image", file);
  if (name) formData.append("name", name);

  const response = await fetch("/api/upload", {
    method: "POST",
    body: formData,
  });

  const data = (await response.json().catch(() => ({}))) as {
    url?: string;
    error?: string;
  };
  if (!response.ok || !data.url) {
    throw new Error(data.error || "Could not upload image.");
  }
  return data.url;
}
