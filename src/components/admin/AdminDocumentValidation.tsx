import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle2, XCircle, FileText, Loader2, ExternalLink } from "lucide-react";
import { useState } from "react";
import type { OwnerDocument } from "@/hooks/useOwnerDocuments";

interface DocumentWithOwner extends OwnerDocument {
  owner?: {
    first_name: string | null;
    last_name: string | null;
  };
}

export const AdminDocumentValidation = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [rejectionReasons, setRejectionReasons] = useState<Record<string, string>>({});

  const { data: documents, isLoading } = useQuery({
    queryKey: ["admin-documents"],
    queryFn: async () => {
      const { data: docsData, error: docsError } = await supabase
        .from("owner_documents")
        .select("*")
        .order("uploaded_at", { ascending: false });

      if (docsError) throw docsError;

      // Fetch profiles for all owners
      const ownerIds = [...new Set(docsData?.map(doc => doc.owner_id) || [])];
      const { data: profilesData, error: profilesError } = await supabase
        .from("profiles")
        .select("id, first_name, last_name")
        .in("id", ownerIds);

      if (profilesError) throw profilesError;

      // Map profiles to documents
      const documentsWithOwners = docsData?.map(doc => ({
        ...doc,
        owner: profilesData?.find(p => p.id === doc.owner_id)
      })) || [];

      return documentsWithOwners as DocumentWithOwner[];
    },
  });

  const updateDocumentStatus = useMutation({
    mutationFn: async ({
      documentId,
      status,
      rejectionReason,
    }: {
      documentId: string;
      status: "approved" | "rejected";
      rejectionReason?: string;
    }) => {
      const { error } = await supabase
        .from("owner_documents")
        .update({
          status,
          rejection_reason: rejectionReason,
          reviewed_at: new Date().toISOString(),
        })
        .eq("id", documentId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-documents"] });
      toast({
        title: "Document traité",
        description: "Le statut du document a été mis à jour.",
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

  const getDocumentTypeLabel = (type: string) => {
    switch (type) {
      case "carte_grise":
        return "Carte grise";
      case "identity":
        return "Pièce d'identité";
      case "insurance":
        return "Assurance";
      default:
        return type;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return <Badge className="bg-green-500">Approuvé</Badge>;
      case "rejected":
        return <Badge variant="destructive">Rejeté</Badge>;
      case "pending":
        return <Badge variant="secondary">En attente</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const pendingDocuments = documents?.filter((doc) => doc.status === "pending") || [];
  const processedDocuments = documents?.filter((doc) => doc.status !== "pending") || [];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {pendingDocuments.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-4">Documents en attente ({pendingDocuments.length})</h3>
          <div className="space-y-4">
            {pendingDocuments.map((doc) => (
              <Card key={doc.id}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2">
                        <FileText className="h-5 w-5 text-muted-foreground" />
                        <span className="font-medium">{getDocumentTypeLabel(doc.document_type)}</span>
                        {getStatusBadge(doc.status)}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Propriétaire: {doc.owner?.first_name} {doc.owner?.last_name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Envoyé le {new Date(doc.uploaded_at!).toLocaleDateString("fr-FR")}
                      </p>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => window.open(doc.document_url, "_blank")}
                        >
                          <ExternalLink className="h-4 w-4 mr-2" />
                          Voir le document
                        </Button>
                      </div>
                      <div className="space-y-2">
                        <Textarea
                          placeholder="Raison du rejet (optionnel)"
                          value={rejectionReasons[doc.id] || ""}
                          onChange={(e) =>
                            setRejectionReasons((prev) => ({
                              ...prev,
                              [doc.id]: e.target.value,
                            }))
                          }
                          className="min-h-[60px]"
                        />
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() =>
                          updateDocumentStatus.mutate({
                            documentId: doc.id,
                            status: "approved",
                          })
                        }
                        disabled={updateDocumentStatus.isPending}
                      >
                        <CheckCircle2 className="h-4 w-4 mr-2" />
                        Approuver
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() =>
                          updateDocumentStatus.mutate({
                            documentId: doc.id,
                            status: "rejected",
                            rejectionReason: rejectionReasons[doc.id],
                          })
                        }
                        disabled={updateDocumentStatus.isPending}
                      >
                        <XCircle className="h-4 w-4 mr-2" />
                        Rejeter
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {processedDocuments.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-4">Documents traités ({processedDocuments.length})</h3>
          <div className="space-y-4">
            {processedDocuments.map((doc) => (
              <Card key={doc.id}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium text-sm">{getDocumentTypeLabel(doc.document_type)}</span>
                        {getStatusBadge(doc.status)}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {doc.owner?.first_name} {doc.owner?.last_name} - 
                        {doc.reviewed_at && ` Traité le ${new Date(doc.reviewed_at).toLocaleDateString("fr-FR")}`}
                      </p>
                      {doc.rejection_reason && (
                        <p className="text-xs text-destructive">Raison: {doc.rejection_reason}</p>
                      )}
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => window.open(doc.document_url, "_blank")}
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {documents?.length === 0 && (
        <div className="text-center py-8 text-muted-foreground">
          Aucun document à afficher
        </div>
      )}
    </div>
  );
};
