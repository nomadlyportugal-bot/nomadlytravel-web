import { supabase } from "@/integrations/supabase/client";

// Community photos bucket
const COMMUNITY_BUCKET = "community-photos";
const CAMPERVAN_BUCKET = "campervan-photos";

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
    .from(COMMUNITY_BUCKET)
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false
    });

  if (error) {
    throw error;
  }

  // Get public URL
  const { data: { publicUrl } } = supabase.storage
    .from(COMMUNITY_BUCKET)
    .getPublicUrl(filePath);

  return publicUrl;
}

export async function deleteCommunityPhoto(photoUrl: string): Promise<void> {
  // Extract path from URL
  const url = new URL(photoUrl);
  const path = url.pathname.split(`/${COMMUNITY_BUCKET}/`)[1];
  
  if (!path) {
    throw new Error('Invalid photo URL');
  }

  const { error } = await supabase.storage
    .from(COMMUNITY_BUCKET)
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

// Campervan photos functions
export async function uploadCampervanPhoto(
  file: File,
  userId: string,
  campervanId: string
): Promise<string> {
  // Generate unique filename
  const fileExt = file.name.split('.').pop();
  const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
  const filePath = `${userId}/${campervanId}/${fileName}`;

  // Upload to storage
  const { error, data } = await supabase.storage
    .from(CAMPERVAN_BUCKET)
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false
    });

  if (error) {
    throw error;
  }

  // Get public URL
  const { data: { publicUrl } } = supabase.storage
    .from(CAMPERVAN_BUCKET)
    .getPublicUrl(filePath);

  return publicUrl;
}

export async function uploadMultipleCampervanPhotos(
  files: File[],
  userId: string,
  campervanId: string
): Promise<string[]> {
  const uploadPromises = files.map(file => uploadCampervanPhoto(file, userId, campervanId));
  return Promise.all(uploadPromises);
}

export async function deleteCampervanPhoto(photoUrl: string): Promise<void> {
  // Extract path from URL
  const url = new URL(photoUrl);
  const path = url.pathname.split(`/${CAMPERVAN_BUCKET}/`)[1];
  
  if (!path) {
    throw new Error('Invalid photo URL');
  }

  const { error } = await supabase.storage
    .from(CAMPERVAN_BUCKET)
    .remove([path]);

  if (error) {
    throw error;
  }
}
