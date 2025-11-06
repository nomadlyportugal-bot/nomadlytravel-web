import { supabase } from "@/integrations/supabase/client";

const BUCKET_NAME = "rental-documents";

export const uploadContractPDF = async (
  file: File,
  bookingId: string,
  userId: string
): Promise<string> => {
  const fileExt = file.name.split('.').pop();
  const fileName = `${userId}/contracts/${bookingId}/contract_${Date.now()}.${fileExt}`;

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

export const deleteContractPDF = async (pdfUrl: string): Promise<void> => {
  const urlParts = pdfUrl.split(`${BUCKET_NAME}/`);
  if (urlParts.length < 2) throw new Error("Invalid PDF URL");

  const filePath = urlParts[1];

  const { error } = await supabase.storage
    .from(BUCKET_NAME)
    .remove([filePath]);

  if (error) throw error;
};

export const generateContractPDFBlob = async (htmlContent: string): Promise<Blob> => {
  // This will be implemented with jsPDF in the component
  // For now, return a placeholder
  return new Blob([htmlContent], { type: 'application/pdf' });
};
