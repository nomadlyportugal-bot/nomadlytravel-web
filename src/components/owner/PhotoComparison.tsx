import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";

interface PhotoComparisonProps {
  checkInPhotos: string[];
  checkOutPhotos: string[];
}

export const PhotoComparison = ({ checkInPhotos, checkOutPhotos }: PhotoComparisonProps) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div>
        <h4 className="text-sm font-medium mb-3 text-foreground">Check-in</h4>
        <div className="grid grid-cols-2 gap-2">
          {checkInPhotos.map((url, i) => (
            <Dialog key={i}>
              <DialogTrigger asChild>
                <button className="relative group">
                  <img
                    src={url}
                    alt={`Check-in photo ${i + 1}`}
                    className="w-full aspect-square object-cover rounded-lg cursor-pointer hover:opacity-80 transition-opacity border border-border"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors rounded-lg" />
                </button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl">
                <img src={url} alt={`Check-in photo ${i + 1}`} className="w-full rounded-lg" />
              </DialogContent>
            </Dialog>
          ))}
        </div>
      </div>
      <div>
        <h4 className="text-sm font-medium mb-3 text-foreground">Check-out</h4>
        <div className="grid grid-cols-2 gap-2">
          {checkOutPhotos.map((url, i) => (
            <Dialog key={i}>
              <DialogTrigger asChild>
                <button className="relative group">
                  <img
                    src={url}
                    alt={`Check-out photo ${i + 1}`}
                    className="w-full aspect-square object-cover rounded-lg cursor-pointer hover:opacity-80 transition-opacity border border-border"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors rounded-lg" />
                </button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl">
                <img src={url} alt={`Check-out photo ${i + 1}`} className="w-full rounded-lg" />
              </DialogContent>
            </Dialog>
          ))}
        </div>
      </div>
    </div>
  );
};
