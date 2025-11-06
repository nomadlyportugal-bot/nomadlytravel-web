import { supabase } from "@/integrations/supabase/client";

const BUCKET_NAME = "rental-documents";

export const uploadSignature = async (
  signatureDataUrl: string,
  bookingId: string,
  userId: string,
  signatureType: 'owner' | 'renter'
): Promise<string> => {
  // Convert base64 to blob
  const response = await fetch(signatureDataUrl);
  const blob = await response.blob();

  const fileName = `${userId}/signatures/${bookingId}/${signatureType}_${Date.now()}.png`;

  const { error: uploadError } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(fileName, blob, {
      contentType: 'image/png',
      cacheControl: '3600',
      upsert: false,
    });

  if (uploadError) throw uploadError;

  const { data: { publicUrl } } = supabase.storage
    .from(BUCKET_NAME)
    .getPublicUrl(fileName);

  return publicUrl;
};

export const deleteSignature = async (signatureUrl: string): Promise<void> => {
  const urlParts = signatureUrl.split(`${BUCKET_NAME}/`);
  if (urlParts.length < 2) throw new Error("Invalid signature URL");

  const filePath = urlParts[1];

  const { error } = await supabase.storage
    .from(BUCKET_NAME)
    .remove([filePath]);

  if (error) throw error;
};
