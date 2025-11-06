import { supabase } from "@/integrations/supabase/client";

const BUCKET_NAME = "rental-documents";

export const uploadCheckInPhoto = async (
  file: File,
  bookingId: string,
  userId: string,
  photoType: 'checkin' | 'checkout'
): Promise<string> => {
  const fileExt = file.name.split('.').pop();
  const fileName = `${userId}/${photoType}/${bookingId}/${photoType}_${Date.now()}.${fileExt}`;

  const { error: uploadError } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(fileName, file, {
      cacheControl: '3600',
      upsert: false,
    });

  if (uploadError) throw uploadError;

  const { data: { publicUrl } } = supabase.storage
    .from(BUCKET_NAME)
    .getPublicUrl(fileName);

  return publicUrl;
};

export const uploadMultipleCheckInPhotos = async (
  files: File[],
  bookingId: string,
  userId: string,
  photoType: 'checkin' | 'checkout'
): Promise<string[]> => {
  const uploadPromises = files.map(file =>
    uploadCheckInPhoto(file, bookingId, userId, photoType)
  );

  return Promise.all(uploadPromises);
};

export const deleteCheckInPhoto = async (photoUrl: string): Promise<void> => {
  const urlParts = photoUrl.split(`${BUCKET_NAME}/`);
  if (urlParts.length < 2) throw new Error("Invalid photo URL");

  const filePath = urlParts[1];

  const { error } = await supabase.storage
    .from(BUCKET_NAME)
    .remove([filePath]);

  if (error) throw error;
};
