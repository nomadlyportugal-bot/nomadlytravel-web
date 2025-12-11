import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Download, Eye, MapPin, Clock, Calendar, TrendingUp } from "lucide-react";
import { generateItineraryPDF } from "@/lib/itinerary-pdf-generator";
import { getDifficultyLabel } from "@/lib/itinerary-utils";

interface Stop {
  id?: string;
  place_name: string;
  description?: string;
  latitude: number;
  longitude: number;
  suggested_duration_hours?: number;
  activities?: string[];
}

interface Itinerary {
  title: string;
  description?: string;
  duration_days: number;
  difficulty?: string | null;
  total_distance_km?: number | null;
  tags?: string[] | null;
  stops?: Stop[];
}

interface ItineraryPDFPreviewProps {
  itinerary: Itinerary;
}

const ItineraryPDFPreview = ({ itinerary }: ItineraryPDFPreviewProps) => {
  const [open, setOpen] = useState(false);

  const handleDownload = () => {
    generateItineraryPDF(itinerary);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="w-full" size="lg">
          <Eye className="mr-2 h-4 w-4" />
          Prévisualiser PDF
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] p-0">
        <DialogHeader className="p-6 pb-0">
          <DialogTitle className="flex items-center justify-between">
            <span>Prévisualisation du PDF</span>
            <Button onClick={handleDownload} size="sm">
              <Download className="mr-2 h-4 w-4" />
              Télécharger
            </Button>
          </DialogTitle>
        </DialogHeader>

        <ScrollArea className="h-[70vh] px-6 pb-6">
          {/* PDF Preview Content */}
          <div className="bg-card border rounded-lg p-8 space-y-6">
            {/* Header */}
            <div className="border-b pb-4">
              <h1 className="text-2xl font-bold text-primary mb-1">NOMADLY</h1>
              <p className="text-sm text-muted-foreground">Votre itinéraire de voyage</p>
            </div>

            {/* Title */}
            <div>
              <h2 className="text-xl font-bold mb-2">{itinerary.title}</h2>
              {itinerary.description && (
                <p className="text-muted-foreground">{itinerary.description}</p>
              )}
            </div>

            {/* Info Box */}
            <div className="bg-muted/50 rounded-lg p-4 grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">Durée</p>
                  <p className="font-medium text-sm">{itinerary.duration_days} jours</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">Difficulté</p>
                  <p className="font-medium text-sm">{getDifficultyLabel(itinerary.difficulty)}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">Étapes</p>
                  <p className="font-medium text-sm">{itinerary.stops?.length || 0}</p>
                </div>
              </div>
              {itinerary.total_distance_km && (
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-primary" />
                  <div>
                    <p className="text-xs text-muted-foreground">Distance</p>
                    <p className="font-medium text-sm">{itinerary.total_distance_km} km</p>
                  </div>
                </div>
              )}
            </div>

            {/* Tags */}
            {itinerary.tags && itinerary.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {itinerary.tags.map((tag, idx) => (
                  <Badge key={idx} variant="secondary" className="text-xs">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}

            <Separator />

            {/* Stops */}
            <div>
              <h3 className="text-lg font-bold mb-4">Étapes de l'itinéraire</h3>
              <div className="space-y-4">
                {itinerary.stops?.map((stop, index) => (
                  <div key={stop.id || index} className="flex gap-4 p-4 bg-muted/30 rounded-lg">
                    <div className="flex-shrink-0">
                      <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm">
                        {index + 1}
                      </div>
                    </div>
                    <div className="flex-1 space-y-2">
                      <h4 className="font-bold">{stop.place_name}</h4>
                      {stop.description && (
                        <p className="text-sm text-muted-foreground">{stop.description}</p>
                      )}
                      <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                        {stop.suggested_duration_hours && (
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {stop.suggested_duration_hours}h
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {stop.latitude.toFixed(4)}, {stop.longitude.toFixed(4)}
                        </span>
                      </div>
                      {stop.activities && stop.activities.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {stop.activities.map((activity, idx) => (
                            <Badge key={idx} variant="outline" className="text-xs">
                              {activity}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer */}
            <div className="text-center text-xs text-muted-foreground pt-4 border-t">
              <p>Généré par Nomadly - La plateforme de location de camping-cars</p>
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};

export default ItineraryPDFPreview;
