const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5MB

export async function uploadImageToImgBB(file) {
  if (!file) {
    throw new Error("Please select an image file.");
  }

  if (!file.type.startsWith("image/")) {
    throw new Error("Only image files (JPG, PNG, WEBP) are allowed.");
  }

  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error("Image size must be 5MB or less.");
  }

  const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
  if (!apiKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_IMGBB_API_KEY in environment variables."
    );
  }

  const formData = new FormData();
  formData.append("image", file);

  const res = await fetch(
    `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      body: formData,
    }
  );

  let data = null;
  try {
    data = await res.json();
  } catch {
    throw new Error("Invalid response from ImgBB upload service.");
  }

  if (!res.ok || !data?.success || !data?.data?.display_url) {
    throw new Error(
      data?.error?.message || "Failed to upload image to ImgBB."
    );
  }

  return data.data.display_url;
}