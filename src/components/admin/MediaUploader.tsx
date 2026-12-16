
import React, { useState } from 'react';
import { Upload, Trash } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface MediaUploaderProps {
  itineraryId: string;
  stepId?: string;
  files: string[];
  onFilesChange: (files: string[]) => void;
  label?: string;
  maxFiles?: number;
}

export function MediaUploader({ 
  itineraryId, 
  stepId, 
  files = [], 
  onFilesChange, 
  label = "Images", 
  maxFiles = 5 
}: MediaUploaderProps) {
  const [isUploading, setIsUploading] = useState(false);
  const { toast } = useToast();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    
    const selectedFiles = Array.from(e.target.files);
    if (selectedFiles.length + files.length > maxFiles) {
      toast({
        title: "Limite atteinte",
        description: `Vous ne pouvez pas ajouter plus de ${maxFiles} fichiers.`,
        variant: "destructive",
      });
      return;
    }

    setIsUploading(true);
    
    try {
      const newUrls = [];
      for (const file of selectedFiles) {
        const fileExt = file.name.split('.').pop();
        const fileName = `${itineraryId}${stepId ? `_${stepId}` : ''}_${Math.random().toString(36).substring(2)}.${fileExt}`;
        const filePath = `${itineraryId}${stepId ? `/${stepId}` : ''}/${fileName}`;
        
        const { data, error } = await supabase.storage
          .from('itinerary_media')
          .upload(filePath, file);
          
        if (error) throw error;
        
        const { data: urlData } = supabase.storage
          .from('itinerary_media')
          .getPublicUrl(filePath);
        
        newUrls.push(urlData.publicUrl);
      }
      
      const updatedFiles = [...files, ...newUrls];
      onFilesChange(updatedFiles);
      
      toast({
        title: "Upload réussi",
        description: "Les fichiers ont été téléchargés avec succès.",
      });
    } catch (error: any) {
      toast({
        title: "Erreur lors de l'upload",
        description: error.message || "Une erreur est survenue",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
      // Reset the file input
      const fileInput = document.getElementById('file-upload') as HTMLInputElement;
      if (fileInput) fileInput.value = '';
    }
  };

  const handleDelete = async (url: string) => {
    try {
      // Extract file path from URL
      const urlParts = url.split('itinerary_media/');
      if (urlParts.length < 2) return;
      
      const filePath = urlParts[1];
      
      await supabase.storage
        .from('itinerary_media')
        .remove([filePath]);
      
      const updatedFiles = files.filter(f => f !== url);
      onFilesChange(updatedFiles);
      
      toast({
        title: "Fichier supprimé",
        description: "Le fichier a été supprimé avec succès.",
      });
    } catch (error: any) {
      toast({
        title: "Erreur lors de la suppression",
        description: error.message || "Une erreur est survenue",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium">{label}</label>
        <div className="flex items-center">
          <span className="text-xs text-muted-foreground mr-2">
            {files.length} / {maxFiles}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isUploading || files.length >= maxFiles}
            className="relative"
          >
            <input
              id="file-upload"
              type="file"
              accept="image/*,video/*"
              multiple
              onChange={handleFileChange}
              disabled={isUploading || files.length >= maxFiles}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            <Upload className="h-4 w-4 mr-2" />
            {isUploading ? 'Chargement...' : 'Ajouter'}
          </Button>
        </div>
      </div>

      {files.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          {files.map((url, index) => (
            <Card key={index} className="overflow-hidden">
              <CardContent className="p-0 aspect-square relative group">
                {url.includes('.mp4') || url.includes('.mov') ? (
                  <video
                    src={url}
                    className="w-full h-full object-cover"
                    controls
                  />
                ) : (
                  <img
                    src={url}
                    alt={`Media ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                )}
                <div className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button
                    variant="destructive"
                    size="icon"
                    onClick={() => handleDelete(url)}
                  >
                    <Trash className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
