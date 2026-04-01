import { useState } from "react";
import { ChevronLeft, ChevronRight, X, ZoomIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTrigger,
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
      <div className="relative h-full group">
        {/* Main Image */}
        <img
          src={allPhotos[selectedIndex]}
          alt={`${alt} - Photo ${selectedIndex + 1}`}
          className="w-full h-full object-cover cursor-pointer transition-transform duration-700 group-hover:scale-105"
          onClick={() => setIsFullscreen(true)}
        />

        {/* Navigation Arrows */}
        {allPhotos.length > 1 && (
          <>
            <Button
              variant="secondary"
              size="icon"
              className="absolute left-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 bg-background/40 backdrop-blur-md border-white/10 hover:bg-background/60 transition-all duration-300 shadow-lg"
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
              className="absolute right-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 bg-background/40 backdrop-blur-md border-white/10 hover:bg-background/60 transition-all duration-300 shadow-lg"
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
          className="absolute bottom-6 right-6 bg-background/60 backdrop-blur-xl border-white/20 hover:bg-background/80 transition-all shadow-xl active:scale-95 z-10"
          onClick={() => setIsFullscreen(true)}
        >
          <ZoomIn className="h-5 w-5 text-primary" />
        </Button>

        {/* Thumbnail Dots */}
        {allPhotos.length > 1 && (
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2.5 p-2 rounded-full bg-black/20 backdrop-blur-md border border-white/10 z-10">
            {allPhotos.map((_, index) => (
              <button
                key={index}
                className={cn(
                  "w-1.5 h-1.5 rounded-full transition-all duration-300",
                  index === selectedIndex
                    ? "bg-primary w-5"
                    : "bg-white/40 hover:bg-white/70"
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
        <div className="absolute top-6 right-6 bg-black/40 backdrop-blur-md border border-white/10 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg z-10">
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
