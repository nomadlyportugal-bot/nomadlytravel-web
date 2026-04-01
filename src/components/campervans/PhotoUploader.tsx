import { useState, useCallback } from "react";
import { X, Upload, Image as ImageIcon, ArrowUp, ArrowDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface PhotoFile {
  file: File;
  preview: string;
  order: number;
  isExisting?: boolean; // true = already saved in DB, file object is a placeholder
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

  const handleFileChange = useCallback((files: FileList | null) => {
    if (!files) return;

    const remainingSlots = maxPhotos - photos.length;
    const filesToAdd = Array.from(files).slice(0, remainingSlots);

    const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

    const newPhotos: PhotoFile[] = filesToAdd
      .filter(file => {
        // Check if file is empty — skip for new uploads only
        if (file.size === 0) {
          console.warn(`File ${file.name} is empty (0 bytes), skipping`);
          return false;
        }
        if (!file.type.startsWith('image/') && file.type !== '') {
          console.warn(`File ${file.name} is not an image`);
          return false;
        }
        if (file.size > MAX_FILE_SIZE) {
          console.warn(`File ${file.name} is too large (${(file.size / 1024 / 1024).toFixed(2)}MB)`);
          return false;
        }
        return true;
      })
      .map((file, index) => ({
        file,
        preview: URL.createObjectURL(file),
        order: photos.length + index,
        isExisting: false,
      }));

    if (newPhotos.length < filesToAdd.length) {
      console.warn(`Some files were skipped (format or size issues)`);
    }

    onPhotosChange([...photos, ...newPhotos]);
  }, [photos, maxPhotos, onPhotosChange]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFileChange(e.dataTransfer.files);
  }, [handleFileChange]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const removePhoto = useCallback((index: number) => {
    const newPhotos = photos.filter((_, i) => i !== index);
    // Reorder remaining photos
    newPhotos.forEach((photo, i) => {
      photo.order = i;
    });
    onPhotosChange(newPhotos);
  }, [photos, onPhotosChange]);

  const movePhoto = useCallback((index: number, direction: 'up' | 'down') => {
    const newPhotos = [...photos];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;

    if (targetIndex < 0 || targetIndex >= newPhotos.length) return;

    [newPhotos[index], newPhotos[targetIndex]] = [newPhotos[targetIndex], newPhotos[index]];

    // Update orders
    newPhotos.forEach((photo, i) => {
      photo.order = i;
    });

    onPhotosChange(newPhotos);
  }, [photos, onPhotosChange]);

  return (
    <div className="space-y-4">
      {/* Upload Zone */}
      {photos.length < maxPhotos && (
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={cn(
            "relative border-2 border-dashed rounded-xl p-8 transition-all duration-200",
            isDragging
              ? "border-primary bg-primary/5 scale-[1.02]"
              : "border-border hover:border-primary/50 hover:bg-muted/30"
          )}
        >
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => handleFileChange(e.target.files)}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            id="photo-upload"
          />

          <label
            htmlFor="photo-upload"
            className="flex flex-col items-center justify-center cursor-pointer"
          >
            <div className="p-4 bg-primary/10 rounded-full mb-4">
              {isDragging ? (
                <Upload className="h-10 w-10 text-primary animate-bounce" />
              ) : (
                <ImageIcon className="h-10 w-10 text-primary" />
              )}
            </div>

            <h3 className="text-lg font-semibold mb-2">
              {isDragging ? "Déposez vos photos ici" : "Ajoutez des photos"}
            </h3>

            <p className="text-sm text-muted-foreground text-center mb-2">
              Glissez-déposez ou cliquez pour sélectionner
            </p>

            <p className="text-xs text-muted-foreground">
              {photos.length} / {maxPhotos} photos • JPG, PNG, WEBP
            </p>
          </label>
        </div>
      )}

      {/* Photos Grid */}
      {photos.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium">
              Photos ({photos.length}/{maxPhotos})
            </h3>
            {photos.length > 0 && (
              <p className="text-xs text-muted-foreground">
                La première photo sera la photo principale
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {photos.map((photo, index) => (
              <Card
                key={index}
                className={cn(
                  "relative group overflow-hidden transition-all hover:shadow-lg",
                  index === 0 && "ring-2 ring-primary ring-offset-2"
                )}
              >
                <div className="aspect-square relative">
                  <img
                    src={photo.preview}
                    alt={`Photo ${index + 1}`}
                    className="w-full h-full object-cover"
                  />

                  {/* Overlay */}
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2">
                    {/* Order buttons */}
                    <div className="flex gap-1">
                      {index > 0 && (
                        <Button
                          size="icon"
                          variant="secondary"
                          className="h-8 w-8"
                          onClick={() => movePhoto(index, 'up')}
                        >
                          <ArrowUp className="h-4 w-4" />
                        </Button>
                      )}
                      {index < photos.length - 1 && (
                        <Button
                          size="icon"
                          variant="secondary"
                          className="h-8 w-8"
                          onClick={() => movePhoto(index, 'down')}
                        >
                          <ArrowDown className="h-4 w-4" />
                        </Button>
                      )}
                    </div>

                    {/* Delete button */}
                    <Button
                      size="icon"
                      variant="destructive"
                      className="h-8 w-8"
                      onClick={() => removePhoto(index)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>

                  {/* Badge for main photo */}
                  {index === 0 && (
                    <div className="absolute top-2 left-2 px-2 py-1 bg-primary text-primary-foreground text-xs font-medium rounded">
                      Photo principale
                    </div>
                  )}

                  {/* Photo number */}
                  <div className="absolute bottom-2 right-2 px-2 py-1 bg-black/70 text-white text-xs rounded">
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
