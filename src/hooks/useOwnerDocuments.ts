import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export type DocumentType = 'carte_grise' | 'identity' | 'insurance';
export type DocumentStatus = 'pending' | 'approved' | 'rejected';

export interface OwnerDocument {
  id: string;
  owner_id: string;
  document_type: DocumentType;
  document_url: string;
  status: DocumentStatus;
  rejection_reason?: string;
  uploaded_at: string;
  reviewed_at?: string;
  reviewed_by?: string;
}

export const useOwnerDocuments = (ownerId: string | undefined) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: documents, isLoading } = useQuery({
    queryKey: ["owner-documents", ownerId],
    queryFn: async () => {
      if (!ownerId) return [];
      
      const { data, error } = await supabase
        .from("owner_documents")
        .select("*")
        .eq("owner_id", ownerId)
        .order("uploaded_at", { ascending: false });

      if (error) throw error;
      return data as OwnerDocument[];
    },
    enabled: !!ownerId,
  });

  const uploadDocument = useMutation({
    mutationFn: async ({ type, file }: { type: DocumentType; file: File }) => {
      if (!ownerId) throw new Error("User ID required");

      // Upload file to storage
      const fileExt = file.name.split('.').pop();
      const fileName = `${ownerId}/${type}-${Date.now()}.${fileExt}`;
      
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('campervan-photos')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('campervan-photos')
        .getPublicUrl(fileName);

      // Insert document record
      const { data, error } = await supabase
        .from("owner_documents")
        .insert({
          owner_id: ownerId,
          document_type: type,
          document_url: publicUrl,
          status: 'pending',
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["owner-documents", ownerId] });
      toast({
        title: "Document envoyé",
        description: "Votre document est en cours de vérification.",
      });
    },
    onError: (error: Error) => {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: error.message,
      });
    },
  });

  const getDocumentByType = (type: DocumentType) => {
    return documents?.find(doc => doc.document_type === type);
  };

  const isVerified = documents?.filter(
    doc => doc.status === 'approved'
  ).length === 2; // carte_grise + identity

  return {
    documents,
    isLoading,
    uploadDocument: uploadDocument.mutate,
    isUploading: uploadDocument.isPending,
    getDocumentByType,
    isVerified,
  };
};
