import { useState, useCallback, useRef, useEffect } from "react";
import { X, Upload, Image as ImageIcon, ArrowUp, ArrowDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export interface PhotoFile {
  id: string;
  file: File;
  preview: string;
  order: number;
  isExisting?: boolean;
}

interface PhotoUploaderProps {
  photos: PhotoFile[];
  onPhotosChange: (photos: PhotoFile[]) => void;
  maxPhotos?: number;
}

export const PhotoUploader = ({
  photos,
  onPhotosChange,
  maxPhotos = 15
}: PhotoUploaderProps) => {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 🧹 Cleanup Object URLs to prevent memory leaks
  useEffect(() => {
    return () => {
      photos.forEach(photo => {
        if (!photo.isExisting && photo.preview.startsWith('blob:')) {
          URL.revokeObjectURL(photo.preview);
        }
      });
    };
  }, []);

  const handleFileChange = useCallback((files: FileList | null) => {
    if (!files) return;

    const remainingSlots = maxPhotos - photos.length;
    if (remainingSlots <= 0) return;

    const filesToAdd = Array.from(files).slice(0, remainingSlots);
    const MAX_FILE_SIZE = 10 * 1024 * 1024; // Increase to 10MB for HD photos

    const newPhotos: PhotoFile[] = filesToAdd
      .filter(file => {
        if (file.size === 0) return false;
        if (!file.type.startsWith('image/') && file.type !== '') return false;
        if (file.size > MAX_FILE_SIZE) return false;
        return true;
      })
      .map((file, index) => ({
        id: `new-${Date.now()}-${index}-${Math.random().toString(36).substr(2, 9)}`,
        file,
        preview: URL.createObjectURL(file),
        order: photos.length + index,
        isExisting: false,
      }));

    if (newPhotos.length > 0) {
      onPhotosChange([...photos, ...newPhotos]);
    }

    // 🔄 Reset input so same file can be uploaded again if deleted
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, [photos, maxPhotos, onPhotosChange]);

  const removePhoto = useCallback((id: string) => {
    const photoToRemove = photos.find(p => p.id === id);
    if (photoToRemove && !photoToRemove.isExisting && photoToRemove.preview.startsWith('blob:')) {
      URL.revokeObjectURL(photoToRemove.preview);
    }

    const filteredPhotos = photos.filter(p => p.id !== id);
    // 🧱 Immutable reordering
    const reorderedPhotos = filteredPhotos.map((photo, i) => ({
      ...photo,
      order: i
    }));
    
    onPhotosChange(reorderedPhotos);
  }, [photos, onPhotosChange]);

  const movePhoto = useCallback((index: number, direction: 'up' | 'down') => {
    const newPhotos = [...photos];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;

    if (targetIndex < 0 || targetIndex >= newPhotos.length) return;

    // 🧱 Immutable Swap
    const temp = { ...newPhotos[index] };
    newPhotos[index] = { ...newPhotos[targetIndex] };
    newPhotos[targetIndex] = temp;

    // 🧱 Immutable Reordering
    const updatedPhotos = newPhotos.map((photo, i) => ({
      ...photo,
      order: i
    }));

    onPhotosChange(updatedPhotos);
  }, [photos, onPhotosChange]);

  return (
    <div className="space-y-6">
      {/* Upload Zone — Produit Fini Styling */}
      {photos.length < maxPhotos && (
        <div
          onDrop={(e) => { e.preventDefault(); setIsDragging(false); handleFileChange(e.dataTransfer.files); }}
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={(e) => { e.preventDefault(); setIsDragging(false); }}
          className={cn(
            "relative border-2 border-dashed rounded-[2rem] p-12 transition-all duration-300",
            isDragging
              ? "border-slate-900 bg-slate-50 scale-[1.01]"
              : "border-slate-200 hover:border-slate-400 hover:bg-slate-50/50"
          )}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => handleFileChange(e.target.files)}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            id="photo-upload"
          />

          <label htmlFor="photo-upload" className="flex flex-col items-center justify-center cursor-pointer text-center">
            <div className="p-5 bg-slate-900 text-white rounded-full mb-6 shadow-xl">
               <Upload className={cn("h-6 w-6", isDragging && "animate-bounce")} />
            </div>

            <h3 className="text-xl font-bold text-slate-900 mb-2">
              {isDragging ? "Déposez ici" : "Ajouter des photos"}
            </h3>

            <p className="text-sm text-slate-500 font-medium max-w-xs">
              Glissez-déposez vos fichiers ou cliquez pour parcourir votre galerie.
            </p>

            <div className="mt-6 px-4 py-1.5 bg-slate-100 rounded-full text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                {photos.length} / {maxPhotos} Photos • JPG, PNG, WEBP
            </div>
          </label>
        </div>
      )}

      {/* High-Definition Photos Grid */}
      {photos.length > 0 && (
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-widest">
              Galerie Sélectionnée
            </h3>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
              La première photo sera mise en avant
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
            {photos.map((photo, index) => (
              <Card
                key={photo.id}
                className={cn(
                  "relative group overflow-hidden border-none shadow-lg transition-all duration-500 rounded-[1.5rem]",
                  index === 0 && "ring-2 ring-slate-900 ring-offset-4"
                )}
              >
                <div className="aspect-[4/5] relative">
                  <img
                    src={photo.preview}
                    alt={`Aperçu ${index + 1}`}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />

                  {/* High Contrast Overlay */}
                  <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center gap-4">
                    <div className="flex gap-2">
                      {index > 0 && (
                        <Button size="icon" variant="secondary" className="h-10 w-10 rounded-xl" onClick={() => movePhoto(index, 'up')}>
                          <ArrowUp className="h-4 w-4" />
                        </Button>
                      )}
                      {index < photos.length - 1 && (
                        <Button size="icon" variant="secondary" className="h-10 w-10 rounded-xl" onClick={() => movePhoto(index, 'down')}>
                          <ArrowDown className="h-4 w-4" />
                        </Button>
                      )}
                    </div>

                    <Button
                      size="icon"
                      variant="destructive"
                      className="h-10 w-10 rounded-xl bg-red-600 hover:bg-red-700"
                      onClick={() => removePhoto(photo.id)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>

                  {/* Main Badge */}
                  {index === 0 && (
                    <div className="absolute top-4 left-4 px-3 py-1 bg-slate-900 text-white text-[9px] font-bold uppercase tracking-widest rounded-full shadow-lg">
                      Photo Principale
                    </div>
                  )}

                  <div className="absolute bottom-4 right-4 px-3 py-1 bg-white/90 backdrop-blur-sm text-slate-900 text-[10px] font-bold rounded-full border border-slate-100 shadow-sm">
                    #{index + 1}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
