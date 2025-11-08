import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Upload, CheckCircle, XCircle, Clock, FileText } from "lucide-react";
import { useOwnerDocuments, DocumentType, OwnerDocument } from "@/hooks/useOwnerDocuments";

interface DocumentUploadProps {
  ownerId: string;
  documentType: DocumentType;
  title: string;
  description: string;
}

export const DocumentUpload = ({ ownerId, documentType, title, description }: DocumentUploadProps) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const { getDocumentByType, uploadDocument, isUploading } = useOwnerDocuments(ownerId);
  
  const document = getDocumentByType(documentType);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleUpload = () => {
    if (selectedFile) {
      uploadDocument({ type: documentType, file: selectedFile });
      setSelectedFile(null);
    }
  };

  const getStatusIcon = (doc?: OwnerDocument) => {
    if (!doc) return <Upload className="h-5 w-5 text-muted-foreground" />;
    
    switch (doc.status) {
      case 'approved':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'rejected':
        return <XCircle className="h-5 w-5 text-red-500" />;
      case 'pending':
        return <Clock className="h-5 w-5 text-yellow-500" />;
    }
  };

  const getStatusText = (doc?: OwnerDocument) => {
    if (!doc) return "Non uploadé";
    
    switch (doc.status) {
      case 'approved':
        return "✅ Approuvé";
      case 'rejected':
        return `❌ Rejeté: ${doc.rejection_reason}`;
      case 'pending':
        return "⏳ En attente de validation";
    }
  };

  return (
    <Card className="p-6">
      <div className="flex items-start gap-4">
        <div className="p-3 rounded-lg bg-primary/10">
          <FileText className="h-6 w-6 text-primary" />
        </div>
        
        <div className="flex-1 space-y-3">
          <div>
            <h3 className="font-semibold text-lg">{title}</h3>
            <p className="text-sm text-muted-foreground">{description}</p>
          </div>

          <div className="flex items-center gap-2">
            {getStatusIcon(document)}
            <span className="text-sm font-medium">{getStatusText(document)}</span>
          </div>

          {document?.status === 'approved' && (
            <a 
              href={document.document_url} 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-sm text-primary hover:underline"
            >
              Voir le document
            </a>
          )}

          {(!document || document.status === 'rejected') && (
            <div className="space-y-3">
              <input
                type="file"
                accept="image/*,.pdf"
                onChange={handleFileChange}
                className="block w-full text-sm text-muted-foreground
                  file:mr-4 file:py-2 file:px-4
                  file:rounded-md file:border-0
                  file:text-sm file:font-semibold
                  file:bg-primary file:text-primary-foreground
                  hover:file:bg-primary/90"
              />
              
              {selectedFile && (
                <Button 
                  onClick={handleUpload} 
                  disabled={isUploading}
                  className="w-full"
                >
                  {isUploading ? "Envoi en cours..." : "Envoyer le document"}
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};
