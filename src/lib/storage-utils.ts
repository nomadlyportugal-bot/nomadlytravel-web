import { supabase } from "@/integrations/supabase/client";

export async function uploadCommunityPhoto(
  file: File,
  userId: string
): Promise<string> {
  // Generate unique filename
  const fileExt = file.name.split('.').pop();
  const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
  const filePath = `${userId}/${fileName}`;

  // Upload to storage
  const { error, data } = await supabase.storage
    .from('community-photos')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false
    });

  if (error) {
    throw error;
  }

  // Get public URL
  const { data: { publicUrl } } = supabase.storage
    .from('community-photos')
    .getPublicUrl(filePath);

  return publicUrl;
}

export async function deleteCommunityPhoto(photoUrl: string): Promise<void> {
  // Extract path from URL
  const url = new URL(photoUrl);
  const path = url.pathname.split('/community-photos/')[1];
  
  if (!path) {
    throw new Error('Invalid photo URL');
  }

  const { error } = await supabase.storage
    .from('community-photos')
    .remove([path]);

  if (error) {
    throw error;
  }
}

export async function uploadMultipleCommunityPhotos(
  files: File[],
  userId: string
): Promise<string[]> {
  const uploadPromises = files.map(file => uploadCommunityPhoto(file, userId));
  return Promise.all(uploadPromises);
}
