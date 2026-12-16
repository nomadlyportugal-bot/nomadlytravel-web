import { supabase } from "@/integrations/supabase/client";
import { Capacitor } from "@capacitor/core";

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
  // Validate file size
  if (file.size === 0) {
    throw new Error("Le fichier est vide");
  }

  if (file.size > 15 * 1024 * 1024) {
    throw new Error("Le fichier est trop volumineux (max 15MB)");
  }

  // Generate unique filename
  const fileExt = file.name.split('.').pop();
  const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
  const filePath = `${userId}/${campervanId}/${fileName}`;

  // Upload to storage
  const { error, data } = await supabase.storage
    .from(CAMPERVAN_BUCKET)
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: true
    });

  if (error) {
    console.error(`❌ Upload failed for ${file.name}:`, error.message);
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
  // Upload one by one to get clear errors and skip empty/invalid files
  const urls: string[] = [];
  for (const file of files) {
    if (file.size === 0) {
      console.warn(`⚠️ Skipping empty file: ${file.name}`);
      continue;
    }
    try {
      const url = await uploadCampervanPhoto(file, userId, campervanId);
      urls.push(url);
    } catch (err: any) {
      console.error(`❌ Failed to upload ${file.name}: ${err.message}`);
      // Continue with remaining files instead of failing everything
    }
  }
  if (urls.length === 0 && files.length > 0) {
    throw new Error("Aucune photo n'a pu être envoyée. Vérifiez la taille des fichiers (max 15MB) et votre connexion.");
  }
  return urls;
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

// Virtual tours functions
const VIRTUAL_TOUR_BUCKET = "virtual-tours";

export async function uploadVirtualTour(
  fileOrUrl: File | string,
  userId: string,
  campervanId: string
): Promise<string> {
  let blob: Blob;
  let fileName: string;

  if (typeof fileOrUrl === 'string') {
    // Convert iOS native file:// path to a Blob
    if (Capacitor.isNativePlatform() && fileOrUrl.startsWith('file://')) {
      try {
        // Strategy 1: Use Capacitor.convertFileSrc() to get a web-accessible URL
        // This converts file:// to capacitor://localhost/_capacitor_file_/... which WKWebView can fetch
        let fetchOk = false;
        try {
          const webUrl = Capacitor.convertFileSrc(fileOrUrl);
          console.log(`🔄 convertFileSrc: ${fileOrUrl} → ${webUrl}`);
          const response = await fetch(webUrl);
          if (response.ok) {
            blob = await response.blob();
            fetchOk = true;
            console.log(`✅ [convertFileSrc] Virtual tour file: ${blob.size} bytes`);
          } else {
            console.warn(`⚠️ convertFileSrc fetch failed: ${response.status}`);
          }
        } catch (fetchErr) {
          console.warn('⚠️ convertFileSrc+fetch failed, trying Filesystem...', fetchErr);
        }

        // Strategy 2: Capacitor Filesystem readFile (base64 fallback)
        if (!fetchOk) {
          try {
            const { Filesystem } = await import('@capacitor/filesystem');
            const rawPath = fileOrUrl.replace('file://', '');
            console.log(`🔄 Filesystem.readFile: ${rawPath}`);
            const fileContent = await Filesystem.readFile({ path: rawPath });
            const base64Data = fileContent.data as string;
            const byteCharacters = atob(base64Data);
            const byteArrays: BlobPart[] = [];
            for (let offset = 0; offset < byteCharacters.length; offset += 8192) {
              const slice = byteCharacters.slice(offset, offset + 8192);
              const byteArray = new Uint8Array(slice.length);
              for (let i = 0; i < slice.length; i++) {
                byteArray[i] = slice.charCodeAt(i);
              }
              byteArrays.push(byteArray);
            }
            blob = new Blob(byteArrays, { type: 'model/vnd.usdz+zip' });
            console.log(`✅ [Filesystem] Virtual tour file: ${blob.size} bytes`);
          } catch (fsErr) {
            console.error('❌ Filesystem fallback also failed:', fsErr);
            throw fsErr;
          }
        }

        // Ensure correct MIME type for USDZ
        if (!blob!.type || blob!.type === 'application/octet-stream') {
          const ext = fileOrUrl.split('.').pop()?.split('?')[0]?.toLowerCase() || '';
          if (ext === 'usdz') {
            blob = new Blob([blob!], { type: 'model/vnd.usdz+zip' });
          }
        }

        fileName = `tour-${Date.now()}.${fileOrUrl.split('.').pop()?.split('?')[0] || 'usdz'}`;
      } catch (err) {
        console.error('❌ All file reading strategies failed:', err);
        throw new Error(`Erreur lecture fichier iOS: ${err instanceof Error ? err.message : String(err)}`);
      }
    } else {
      const response = await fetch(fileOrUrl);
      if (!response.ok) {
        throw new Error(`Impossible de lire le fichier: ${response.statusText}`);
      }
      blob = await response.blob();
      const ext = fileOrUrl.split('.').pop()?.split('?')[0] || 'usdz';
      fileName = `tour-${Date.now()}.${ext}`;
    }
  } else {
    // It's a File object
    blob = fileOrUrl;
    fileName = fileOrUrl.name;
  }

  const filePath = `${userId}/${campervanId}/${fileName}`;

  const { error } = await supabase.storage
    .from(VIRTUAL_TOUR_BUCKET)
    .upload(filePath, blob, {
      cacheControl: '3600',
      upsert: true,
      contentType: fileName.endsWith('.usdz') ? 'model/vnd.usdz+zip' : undefined
    });

  if (error) {
    throw error;
  }

  const { data: { publicUrl } } = supabase.storage
    .from(VIRTUAL_TOUR_BUCKET)
    .getPublicUrl(filePath);

  return publicUrl;
}

export async function uploadVirtualTourJson(
  fileOrUrl: string,
  userId: string,
  campervanId: string
): Promise<string> {
  let blob: Blob;
  let fileName: string;

  if (typeof fileOrUrl === 'string') {
    if (Capacitor.isNativePlatform() && fileOrUrl.startsWith('file://')) {
      try {
        let fetchOk = false;
        try {
          const webUrl = Capacitor.convertFileSrc(fileOrUrl);
          const response = await fetch(webUrl);
          if (response.ok) {
            blob = await response.blob();
            fetchOk = true;
          }
        } catch (fetchErr) {
          console.warn('⚠️ convertFileSrc+fetch failed for JSON, trying Filesystem...', fetchErr);
        }

        if (!fetchOk) {
          const { Filesystem } = await import('@capacitor/filesystem');
          const rawPath = fileOrUrl.replace('file://', '');
          const fileContent = await Filesystem.readFile({ path: rawPath });
          const base64Data = fileContent.data as string;
          // Decode base64 to Blob
          const byteStr = atob(base64Data);
          const buffer = new ArrayBuffer(byteStr.length);
          const view = new Uint8Array(buffer);
          for (let i = 0; i < byteStr.length; i++) {
            view[i] = byteStr.charCodeAt(i);
          }
          blob = new Blob([buffer], { type: 'application/json' });
        }
        fileName = `tour-metadata-${Date.now()}.json`;
      } catch (err) {
        throw new Error(`Erreur lecture JSON iOS: ${err instanceof Error ? err.message : String(err)}`);
      }
    } else {
      const response = await fetch(fileOrUrl);
      if (!response.ok) {
        throw new Error(`Impossible de lire le JSON: ${response.statusText}`);
      }
      blob = await response.blob();
      fileName = `tour-metadata-${Date.now()}.json`;
    }
  } else {
    throw new Error("Invalid URL for JSON upload");
  }

  const filePath = `${userId}/${campervanId}/${fileName}`;

  const { error } = await supabase.storage
    .from(VIRTUAL_TOUR_BUCKET)
    .upload(filePath, blob, {
      cacheControl: '3600',
      upsert: true,
      contentType: 'application/json'
    });

  if (error) {
    throw error;
  }

  const { data: { publicUrl } } = supabase.storage
    .from(VIRTUAL_TOUR_BUCKET)
    .getPublicUrl(filePath);

  return publicUrl;
}
