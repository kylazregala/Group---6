
import { supabase } from "./supabaseClient";

export async function uploadFoodImage(
  entryId: number,
  image: File
): Promise<string> {
  if (image.type !== "image/webp") {
    throw new Error("Only WebP images can be uploaded.");
  }

  const filePath = `entries/${entryId}/${crypto.randomUUID()}.webp`;

  const { error } = await supabase.storage
    .from("food-photos")
    .upload(filePath, image, {
      contentType: "image/webp",
      upsert: false,
    });

  if (error) {
    throw new Error(`Image upload failed: ${error.message}`);
  }

  return filePath;
}
