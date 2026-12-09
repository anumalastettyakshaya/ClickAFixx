const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

export async function classifyCivicIssue({
  imageFile,
  description = "",
  locationText = "",
}) {
  if (!imageFile) {
    throw new Error("An image file is required for classification.");
  }

  const formData = new FormData();
  formData.append("image", imageFile);
  if (description.trim()) {
    formData.append("description", description.trim());
  }
  if (locationText.trim()) {
    formData.append("location_text", locationText.trim());
  }

  const response = await fetch(`${API_BASE_URL}/api/ai/classify`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      `Classification request failed (${response.status}): ${errorText}`
    );
  }

  return response.json();
}
