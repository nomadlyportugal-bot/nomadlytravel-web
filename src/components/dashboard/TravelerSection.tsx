import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar, MapPin, Clock, FileText } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { InvoicesSection } from "@/components/invoices/InvoicesSection";

interface Booking {
  id: string;
  start_date: string;
  end_date: string;
  status: string;
  campervans?: {
    name: string;
    location: string;
  };
}

interface TravelerSectionProps {
  bookings: Booking[];
  userId?: string;
}

export const TravelerSection = ({ bookings, userId }: TravelerSectionProps) => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get("tab") || "bookings";

  const handleTabChange = (value: string) => {
    setSearchParams({ tab: value });
  };

  return (
    <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-4">
      <TabsList className="grid w-full grid-cols-2 max-w-md">
        <TabsTrigger value="bookings" className="flex items-center gap-2">
          <Calendar className="h-4 w-4" />
          Réservations
        </TabsTrigger>
        <TabsTrigger value="invoices" className="flex items-center gap-2">
          <FileText className="h-4 w-4" />
          Factures
        </TabsTrigger>
      </TabsList>

      <TabsContent value="bookings" className="space-y-4">
        {bookings.length === 0 ? (
          <Card className="border-border/50 bg-gradient-to-br from-card to-muted/20">
            <CardContent className="pt-8 pb-8 md:pt-12 md:pb-12 text-center">
              <div className="max-w-md mx-auto space-y-4">
                <div className="w-14 h-14 md:w-16 md:h-16 mx-auto rounded-full bg-primary/10 flex items-center justify-center">
                  <Calendar className="h-6 w-6 md:h-8 md:w-8 text-primary" />
                </div>
                <div>
                  <h3 className="text-lg md:text-xl font-semibold mb-2">Aucune réservation</h3>
                  <p className="text-sm md:text-base text-muted-foreground">
                    Commencez votre aventure en réservant votre premier camping-car
                  </p>
                </div>
                <Button 
                  onClick={() => navigate("/campervans")} 
                  size="lg"
                  className="mt-4 h-11 md:h-10"
                >
                  Découvrir les camping-cars
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            <div>
              <h2 className="text-xl md:text-2xl font-bold mb-1 md:mb-2">Mes réservations</h2>
              <p className="text-sm md:text-base text-muted-foreground">Gérez vos voyages en camping-car</p>
            </div>
            
            <div className="grid gap-3 md:gap-4 grid-cols-1 md:grid-cols-2">
              {bookings.map((booking) => (
                <Card 
                  key={booking.id} 
                  className="border-border/50 hover:shadow-lg transition-all duration-300 bg-gradient-to-br from-card to-muted/20 cursor-pointer active:scale-[0.98]"
                  onClick={() => navigate(`/bookings/${booking.id}`)}
                >
                  <CardHeader className="pb-2 md:pb-4">
                    <CardTitle className="text-base md:text-lg">{booking.campervans?.name || "Camping-car"}</CardTitle>
                    <CardDescription className="flex items-center gap-1 text-xs md:text-sm">
                      <MapPin className="h-3 w-3" />
                      {booking.campervans?.location || "Portugal"}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-xs md:text-sm">
                        <Calendar className="h-4 w-4 text-primary flex-shrink-0" />
                        <span className="text-muted-foreground">
                          Du {new Date(booking.start_date).toLocaleDateString('fr-FR')} au {new Date(booking.end_date).toLocaleDateString('fr-FR')}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs md:text-sm">
                        <Clock className="h-4 w-4 text-primary flex-shrink-0" />
                        <span className={`font-medium ${
                          booking.status === 'confirmed' ? 'text-primary' :
                          booking.status === 'pending' ? 'text-accent' :
                          booking.status === 'cancelled' ? 'text-destructive' :
                          'text-muted-foreground'
                        }`}>
                          {booking.status === 'confirmed' ? 'Confirmé' :
                           booking.status === 'pending' ? 'En attente' :
                           booking.status === 'cancelled' ? 'Annulé' :
                           booking.status === 'completed' ? 'Terminé' :
                           booking.status}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </TabsContent>

      <TabsContent value="invoices">
        <InvoicesSection userId={userId} />
      </TabsContent>
    </Tabs>
  );
};
