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
      <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 h-[300px] sm:h-[400px] md:h-[500px] overflow-hidden rounded-2xl shadow-xl hover:shadow-2xl transition-shadow duration-500">
          {/* Main Large Image */}
          <div className="md:col-span-2 relative group cursor-pointer overflow-hidden" onClick={() => setIsFullscreen(true)}>
            <img
              src={allPhotos[selectedIndex] || allPhotos[0]}
              alt={`${alt} - Main`}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-black/5 group-hover:bg-transparent transition-colors duration-300" />
          </div>

          {/* Side Grid */}
          <div className="hidden md:grid md:col-span-2 grid-cols-2 gap-3 relative">
            {allPhotos.slice(1, 5).map((photo, index) => (
              <div 
                key={index} 
                className="relative group cursor-pointer overflow-hidden"
                onClick={() => {
                  setSelectedIndex(index + 1);
                  setIsFullscreen(true);
                }}
              >
                <img
                  src={photo}
                  alt={`${alt} - Photo ${index + 2}`}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors duration-300" />
              </div>
            ))}
            
            {/* Placeholder if less than 5 photos */}
            {allPhotos.length < 5 && Array.from({ length: 4 - (allPhotos.length - 1) }).map((_, i) => (
              <div key={`placeholder-${i}`} className="bg-muted flex items-center justify-center rounded-sm border border-dashed border-muted-foreground/20">
                <p className="text-[10px] text-muted-foreground uppercase opacity-30 font-bold tracking-widest">Nomadly Preview</p>
              </div>
            ))}

            {/* View All Button Overlay */}
            <Button
              variant="secondary"
              className="absolute bottom-6 right-6 bg-white/90 backdrop-blur-md text-foreground hover:bg-white shadow-xl border-none font-bold px-6 rounded-xl transition-all hover:scale-105 active:scale-95"
              onClick={() => setIsFullscreen(true)}
            >
              <ZoomIn className="h-4 w-4 mr-2" />
              Afficher les {allPhotos.length} photos
            </Button>
          </div>
        </div>

        {/* Mobile swipe controls */}
        <div className="md:hidden absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-3">
          {allPhotos.length > 1 && (
            <>
              <button 
                className="w-8 h-8 rounded-full bg-black/50 backdrop-blur-md text-white flex items-center justify-center" 
                onClick={() => setSelectedIndex(prev => (prev - 1 + allPhotos.length) % allPhotos.length)}
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <div className="bg-black/60 backdrop-blur-md text-white px-3 py-1 rounded-full text-xs font-bold ring-1 ring-white/20">
                {selectedIndex + 1} / {allPhotos.length}
              </div>
              <button 
                className="w-8 h-8 rounded-full bg-black/50 backdrop-blur-md text-white flex items-center justify-center" 
                onClick={() => setSelectedIndex(prev => (prev + 1) % allPhotos.length)}
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </>
          )}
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
