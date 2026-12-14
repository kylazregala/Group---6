
import { supabase } from "../lib/supabaseClient";

export async function uploadFoodEntryImage(
    entryId: number,
    image: File
): Promise<void> {

    // Determine the file extension based on its MIME type
    const extensions: Record<string, string> = {
        "image/jpeg": "jpg",
        "image/png": "png",
        "image/webp": "webp"
    };

    const extension = extensions[image.type];

    if (!extension) {
        throw new Error("Unsupported image format.");
    }

    // Generate the storage path
    const imagePath = `entries/${entryId}/${crypto.randomUUID()}.${extension}`;

    // Upload the image to Supabase Storage
    const { error: uploadError } = await supabase
        .storage
        .from("food-photos")
        .upload(imagePath, image);

    if (uploadError) throw uploadError;

    // Save the image path in the food_entries table
    const { error: updateError } = await supabase
        .from("food_entries")
        .update({ image_path: imagePath })
        .eq("id", entryId);

    if (updateError) throw updateError;
}
