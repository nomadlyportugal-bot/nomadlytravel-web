import { useState } from "react";
import { ChevronLeft, ChevronRight, X, ZoomIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

interface PhotoGalleryProps {
  mainPhoto: string | null;
  photos: { photo_url: string }[];
  alt: string;
}

export const PhotoGallery = ({ mainPhoto, photos, alt }: PhotoGalleryProps) => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Combine main photo with additional photos
  const allPhotos = [
    ...(mainPhoto ? [mainPhoto] : []),
    ...photos.map((p) => p.photo_url),
  ].filter(Boolean);

  if (allPhotos.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-muted">
        <p className="text-muted-foreground">Aucune image disponible</p>
      </div>
    );
  }

  const goToNext = () => {
    setSelectedIndex((prev) => (prev + 1) % allPhotos.length);
  };

  const goToPrev = () => {
    setSelectedIndex((prev) => (prev - 1 + allPhotos.length) % allPhotos.length);
  };

  return (
    <>
      <div className="relative h-full">
        {/* Main Image */}
        <img
          src={allPhotos[selectedIndex]}
          alt={`${alt} - Photo ${selectedIndex + 1}`}
          className="w-full h-full object-cover cursor-pointer"
          onClick={() => setIsFullscreen(true)}
        />

        {/* Navigation Arrows */}
        {allPhotos.length > 1 && (
          <>
            <Button
              variant="secondary"
              size="icon"
              className="absolute left-4 top-1/2 -translate-y-1/2 opacity-80 hover:opacity-100"
              onClick={(e) => {
                e.stopPropagation();
                goToPrev();
              }}
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <Button
              variant="secondary"
              size="icon"
              className="absolute right-4 top-1/2 -translate-y-1/2 opacity-80 hover:opacity-100"
              onClick={(e) => {
                e.stopPropagation();
                goToNext();
              }}
            >
              <ChevronRight className="h-5 w-5" />
            </Button>
          </>
        )}

        {/* Zoom Button */}
        <Button
          variant="secondary"
          size="icon"
          className="absolute bottom-4 right-4 opacity-80 hover:opacity-100"
          onClick={() => setIsFullscreen(true)}
        >
          <ZoomIn className="h-5 w-5" />
        </Button>

        {/* Thumbnail Dots */}
        {allPhotos.length > 1 && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
            {allPhotos.map((_, index) => (
              <button
                key={index}
                className={cn(
                  "w-2 h-2 rounded-full transition-all",
                  index === selectedIndex
                    ? "bg-white w-6"
                    : "bg-white/50 hover:bg-white/75"
                )}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedIndex(index);
                }}
              />
            ))}
          </div>
        )}

        {/* Photo Counter */}
        <div className="absolute top-4 right-4 bg-black/50 text-white text-sm px-3 py-1 rounded-full">
          {selectedIndex + 1} / {allPhotos.length}
        </div>
      </div>

      {/* Fullscreen Modal */}
      <Dialog open={isFullscreen} onOpenChange={setIsFullscreen}>
        <DialogContent className="max-w-[95vw] max-h-[95vh] p-0 bg-black/95 border-none">
          <div className="relative w-full h-[90vh] flex items-center justify-center">
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-4 right-4 text-white hover:bg-white/20 z-50"
              onClick={() => setIsFullscreen(false)}
            >
              <X className="h-6 w-6" />
            </Button>

            <img
              src={allPhotos[selectedIndex]}
              alt={`${alt} - Photo ${selectedIndex + 1}`}
              className="max-w-full max-h-full object-contain"
            />

            {allPhotos.length > 1 && (
              <>
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-white hover:bg-white/20"
                  onClick={goToPrev}
                >
                  <ChevronLeft className="h-8 w-8" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-white hover:bg-white/20"
                  onClick={goToNext}
                >
                  <ChevronRight className="h-8 w-8" />
                </Button>
              </>
            )}

            {/* Thumbnails */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 overflow-x-auto max-w-[90vw] p-2">
              {allPhotos.map((photo, index) => (
                <button
                  key={index}
                  className={cn(
                    "w-16 h-12 rounded overflow-hidden flex-shrink-0 transition-all",
                    index === selectedIndex
                      ? "ring-2 ring-white"
                      : "opacity-50 hover:opacity-100"
                  )}
                  onClick={() => setSelectedIndex(index)}
                >
                  <img
                    src={photo}
                    alt={`Thumbnail ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
