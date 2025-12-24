import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle 
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { 
  CheckCircle2, 
  XCircle, 
  FileText, 
  Loader2, 
  ChevronDown, 
  ChevronRight,
  User,
  Search,
  Filter,
  Eye,
  FileImage,
  ShieldCheck,
  Clock,
  AlertTriangle
} from "lucide-react";
import { useState, useMemo } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

interface OwnerDocument {
  id: string;
  owner_id: string;
  document_type: string;
  document_url: string;
  status: string;
  rejection_reason: string | null;
  uploaded_at: string | null;
  reviewed_at: string | null;
}

interface OwnerWithDocuments {
  id: string;
  first_name: string | null;
  last_name: string | null;
  email: string | null;
  documents: OwnerDocument[];
  verificationStatus: 'verified' | 'pending' | 'rejected' | 'incomplete';
}

export const AdminDocumentValidation = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [expandedOwners, setExpandedOwners] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [previewDocument, setPreviewDocument] = useState<OwnerDocument | null>(null);
  const [rejectingDocument, setRejectingDocument] = useState<OwnerDocument | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");

  const { data: ownersWithDocs, isLoading } = useQuery({
    queryKey: ["admin-documents-grouped"],
    queryFn: async () => {
      // Fetch all documents
      const { data: docsData, error: docsError } = await supabase
        .from("owner_documents")
        .select("*")
        .order("uploaded_at", { ascending: false });

      if (docsError) throw docsError;

      // Get unique owner IDs
      const ownerIds = [...new Set(docsData?.map(doc => doc.owner_id) || [])];
      
      if (ownerIds.length === 0) return [];

      // Fetch profiles
      const { data: profilesData, error: profilesError } = await supabase
        .from("profiles")
        .select("id, first_name, last_name, email")
        .in("id", ownerIds);

      if (profilesError) throw profilesError;

      // Group documents by owner
      const ownersMap = new Map<string, OwnerWithDocuments>();
      
      profilesData?.forEach(profile => {
        const ownerDocs = docsData?.filter(doc => doc.owner_id === profile.id) || [];
        
        // Determine verification status
        const hasIdentity = ownerDocs.some(d => d.document_type === 'identity');
        const hasCarteGrise = ownerDocs.some(d => d.document_type === 'carte_grise');
        const allApproved = ownerDocs.length >= 2 && ownerDocs.every(d => d.status === 'approved');
        const anyRejected = ownerDocs.some(d => d.status === 'rejected');
        const anyPending = ownerDocs.some(d => d.status === 'pending');

        let verificationStatus: OwnerWithDocuments['verificationStatus'];
        if (allApproved && hasIdentity && hasCarteGrise) {
          verificationStatus = 'verified';
        } else if (anyRejected) {
          verificationStatus = 'rejected';
        } else if (anyPending) {
          verificationStatus = 'pending';
        } else {
          verificationStatus = 'incomplete';
        }

        ownersMap.set(profile.id, {
          id: profile.id,
          first_name: profile.first_name,
          last_name: profile.last_name,
          email: profile.email,
          documents: ownerDocs,
          verificationStatus
        });
      });

      return Array.from(ownersMap.values());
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
          rejection_reason: rejectionReason || null,
          reviewed_at: new Date().toISOString(),
        })
        .eq("id", documentId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-documents-grouped"] });
      queryClient.invalidateQueries({ queryKey: ["platform-stats-realtime"] });
      setRejectingDocument(null);
      setRejectionReason("");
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

  const approveAllDocuments = useMutation({
    mutationFn: async (ownerId: string) => {
      const { error } = await supabase
        .from("owner_documents")
        .update({
          status: 'approved',
          reviewed_at: new Date().toISOString(),
        })
        .eq("owner_id", ownerId)
        .eq("status", "pending");

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-documents-grouped"] });
      queryClient.invalidateQueries({ queryKey: ["platform-stats-realtime"] });
      toast({
        title: "Documents approuvés",
        description: "Tous les documents ont été approuvés.",
      });
    },
  });

  const filteredOwners = useMemo(() => {
    if (!ownersWithDocs) return [];
    
    return ownersWithDocs.filter(owner => {
      // Search filter
      const searchLower = searchQuery.toLowerCase();
      const matchesSearch = !searchQuery || 
        owner.first_name?.toLowerCase().includes(searchLower) ||
        owner.last_name?.toLowerCase().includes(searchLower) ||
        owner.email?.toLowerCase().includes(searchLower);

      // Status filter
      const matchesStatus = statusFilter === "all" || owner.verificationStatus === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [ownersWithDocs, searchQuery, statusFilter]);

  const toggleOwner = (ownerId: string) => {
    const newExpanded = new Set(expandedOwners);
    if (newExpanded.has(ownerId)) {
      newExpanded.delete(ownerId);
    } else {
      newExpanded.add(ownerId);
    }
    setExpandedOwners(newExpanded);
  };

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
        return <Badge className="bg-green-500/10 text-green-600 border-green-500/20">Approuvé</Badge>;
      case "rejected":
        return <Badge variant="destructive" className="bg-destructive/10">Rejeté</Badge>;
      case "pending":
        return <Badge variant="secondary" className="bg-amber-500/10 text-amber-600 border-amber-500/20">En attente</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const getVerificationBadge = (status: OwnerWithDocuments['verificationStatus']) => {
    switch (status) {
      case "verified":
        return (
          <Badge className="bg-green-500/10 text-green-600 border-green-500/20 gap-1">
            <ShieldCheck className="h-3 w-3" />
            Vérifié
          </Badge>
        );
      case "pending":
        return (
          <Badge variant="secondary" className="bg-amber-500/10 text-amber-600 border-amber-500/20 gap-1">
            <Clock className="h-3 w-3" />
            En attente
          </Badge>
        );
      case "rejected":
        return (
          <Badge variant="destructive" className="bg-destructive/10 gap-1">
            <AlertTriangle className="h-3 w-3" />
            Rejeté
          </Badge>
        );
      default:
        return (
          <Badge variant="outline" className="gap-1">
            <FileText className="h-3 w-3" />
            Incomplet
          </Badge>
        );
    }
  };

  const isImageFile = (url: string) => {
    return /\.(jpg|jpeg|png|gif|webp)$/i.test(url);
  };

  const pendingCount = ownersWithDocs?.filter(o => o.verificationStatus === 'pending').length || 0;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-amber-500/5 border-amber-500/20">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 bg-amber-500/10 rounded-lg">
              <Clock className="h-5 w-5 text-amber-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-amber-600">{pendingCount}</p>
              <p className="text-xs text-muted-foreground">En attente</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-green-500/5 border-green-500/20">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 bg-green-500/10 rounded-lg">
              <ShieldCheck className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-green-600">
                {ownersWithDocs?.filter(o => o.verificationStatus === 'verified').length || 0}
              </p>
              <p className="text-xs text-muted-foreground">Vérifiés</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-destructive/5 border-destructive/20">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 bg-destructive/10 rounded-lg">
              <AlertTriangle className="h-5 w-5 text-destructive" />
            </div>
            <div>
              <p className="text-2xl font-bold text-destructive">
                {ownersWithDocs?.filter(o => o.verificationStatus === 'rejected').length || 0}
              </p>
              <p className="text-xs text-muted-foreground">Rejetés</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 bg-muted rounded-lg">
              <User className="h-5 w-5 text-muted-foreground" />
            </div>
            <div>
              <p className="text-2xl font-bold">{ownersWithDocs?.length || 0}</p>
              <p className="text-xs text-muted-foreground">Propriétaires</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher un propriétaire..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-48">
            <Filter className="h-4 w-4 mr-2" />
            <SelectValue placeholder="Filtrer par statut" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les statuts</SelectItem>
            <SelectItem value="pending">En attente</SelectItem>
            <SelectItem value="verified">Vérifiés</SelectItem>
            <SelectItem value="rejected">Rejetés</SelectItem>
            <SelectItem value="incomplete">Incomplets</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Owners List */}
      <div className="space-y-3">
        {filteredOwners.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Aucun propriétaire trouvé</p>
          </div>
        ) : (
          filteredOwners.map((owner) => (
            <Collapsible
              key={owner.id}
              open={expandedOwners.has(owner.id)}
              onOpenChange={() => toggleOwner(owner.id)}
            >
              <Card className="overflow-hidden">
                <CollapsibleTrigger asChild>
                  <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-muted rounded-full">
                          <User className="h-4 w-4" />
                        </div>
                        <div>
                          <CardTitle className="text-base font-medium">
                            {owner.first_name || ''} {owner.last_name || 'Utilisateur'}
                          </CardTitle>
                          <p className="text-xs text-muted-foreground">{owner.email}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        {getVerificationBadge(owner.verificationStatus)}
                        <Badge variant="outline">{owner.documents.length} doc(s)</Badge>
                        {expandedOwners.has(owner.id) ? (
                          <ChevronDown className="h-4 w-4 text-muted-foreground" />
                        ) : (
                          <ChevronRight className="h-4 w-4 text-muted-foreground" />
                        )}
                      </div>
                    </div>
                  </CardHeader>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <CardContent className="pt-0 pb-4 px-4 space-y-4">
                    {/* Quick actions for pending */}
                    {owner.verificationStatus === 'pending' && (
                      <div className="flex justify-end">
                        <Button
                          size="sm"
                          onClick={() => approveAllDocuments.mutate(owner.id)}
                          disabled={approveAllDocuments.isPending}
                        >
                          <CheckCircle2 className="h-4 w-4 mr-2" />
                          Tout approuver
                        </Button>
                      </div>
                    )}

                    {/* Documents grid */}
                    <div className="grid gap-3 sm:grid-cols-2">
                      {owner.documents.map((doc) => (
                        <div
                          key={doc.id}
                          className="flex items-center gap-3 p-3 rounded-lg border bg-card"
                        >
                          {/* Thumbnail */}
                          <div 
                            className="w-16 h-16 rounded-md bg-muted flex items-center justify-center cursor-pointer hover:opacity-80 transition-opacity overflow-hidden"
                            onClick={() => setPreviewDocument(doc)}
                          >
                            {isImageFile(doc.document_url) ? (
                              <img 
                                src={doc.document_url} 
                                alt={doc.document_type}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <FileImage className="h-6 w-6 text-muted-foreground" />
                            )}
                          </div>

                          {/* Info */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-medium text-sm truncate">
                                {getDocumentTypeLabel(doc.document_type)}
                              </span>
                              {getStatusBadge(doc.status)}
                            </div>
                            <p className="text-xs text-muted-foreground">
                              {doc.uploaded_at && new Date(doc.uploaded_at).toLocaleDateString("fr-FR")}
                            </p>
                            {doc.rejection_reason && (
                              <p className="text-xs text-destructive truncate mt-1">
                                {doc.rejection_reason}
                              </p>
                            )}
                          </div>

                          {/* Actions */}
                          <div className="flex flex-col gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => setPreviewDocument(doc)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            {doc.status === 'pending' && (
                              <>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8 text-green-600 hover:text-green-700 hover:bg-green-500/10"
                                  onClick={() => updateDocumentStatus.mutate({
                                    documentId: doc.id,
                                    status: 'approved'
                                  })}
                                  disabled={updateDocumentStatus.isPending}
                                >
                                  <CheckCircle2 className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                                  onClick={() => setRejectingDocument(doc)}
                                  disabled={updateDocumentStatus.isPending}
                                >
                                  <XCircle className="h-4 w-4" />
                                </Button>
                              </>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </CollapsibleContent>
              </Card>
            </Collapsible>
          ))
        )}
      </div>

      {/* Preview Dialog */}
      <Dialog open={!!previewDocument} onOpenChange={() => setPreviewDocument(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>
              {previewDocument && getDocumentTypeLabel(previewDocument.document_type)}
            </DialogTitle>
            <DialogDescription>
              Prévisualisation du document
            </DialogDescription>
          </DialogHeader>
          <div className="flex-1 overflow-auto">
            {previewDocument && isImageFile(previewDocument.document_url) ? (
              <img 
                src={previewDocument.document_url} 
                alt="Document"
                className="w-full h-auto max-h-[60vh] object-contain rounded-lg"
              />
            ) : previewDocument ? (
              <iframe
                src={previewDocument.document_url}
                className="w-full h-[60vh] rounded-lg border"
                title="Document preview"
              />
            ) : null}
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            {previewDocument?.status === 'pending' && (
              <>
                <Button
                  variant="outline"
                  onClick={() => {
                    setRejectingDocument(previewDocument);
                    setPreviewDocument(null);
                  }}
                >
                  <XCircle className="h-4 w-4 mr-2" />
                  Rejeter
                </Button>
                <Button
                  onClick={() => {
                    updateDocumentStatus.mutate({
                      documentId: previewDocument.id,
                      status: 'approved'
                    });
                    setPreviewDocument(null);
                  }}
                  disabled={updateDocumentStatus.isPending}
                >
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                  Approuver
                </Button>
              </>
            )}
            <Button variant="ghost" onClick={() => setPreviewDocument(null)}>
              Fermer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={!!rejectingDocument} onOpenChange={() => setRejectingDocument(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rejeter le document</DialogTitle>
            <DialogDescription>
              Indiquez la raison du rejet pour informer le propriétaire.
            </DialogDescription>
          </DialogHeader>
          <Textarea
            placeholder="Raison du rejet..."
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            className="min-h-[100px]"
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectingDocument(null)}>
              Annuler
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (rejectingDocument) {
                  updateDocumentStatus.mutate({
                    documentId: rejectingDocument.id,
                    status: 'rejected',
                    rejectionReason: rejectionReason
                  });
                }
              }}
              disabled={updateDocumentStatus.isPending || !rejectionReason.trim()}
            >
              <XCircle className="h-4 w-4 mr-2" />
              Confirmer le rejet
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};