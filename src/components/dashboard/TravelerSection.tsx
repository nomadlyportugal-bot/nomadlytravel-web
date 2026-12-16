import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin, Clock, FileText, User, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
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
    <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-6">
      <TabsList className="bg-slate-100/80 p-1 rounded-lg">
        <TabsTrigger 
          value="bookings" 
          className="px-4 py-2 rounded-md data-[state=active]:bg-white data-[state=active]:shadow-sm transition-all font-semibold text-sm"
        >
          <Calendar className="h-4 w-4 mr-2" />
          Réservations
        </TabsTrigger>
        <TabsTrigger 
          value="invoices" 
          className="px-4 py-2 rounded-md data-[state=active]:bg-white data-[state=active]:shadow-sm transition-all font-semibold text-sm"
        >
          <FileText className="h-4 w-4 mr-2" />
          Factures
        </TabsTrigger>
      </TabsList>

      <TabsContent value="bookings" className="space-y-6">
        {bookings.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 bg-white rounded-xl border border-slate-100 shadow-sm">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
              <Calendar className="h-8 w-8 text-slate-300" />
            </div>
            <h3 className="text-xl font-bold text-slate-800">Aucun voyage pour le moment</h3>
            <p className="text-slate-500 mt-1 max-w-xs text-center">
              Vos réservations apparaîtront ici dès que vous aurez planifié votre prochaine aventure.
            </p>
            <Button 
              onClick={() => navigate("/campervans")} 
              className="mt-6 font-bold"
            >
              Explorer les camping-cars
            </Button>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
              {bookings.map((booking) => (
                <Card 
                  key={booking.id} 
                  className="bg-white border border-slate-100 shadow-sm hover:shadow-md transition-shadow cursor-pointer overflow-hidden rounded-xl"
                  onClick={() => navigate(`/bookings/${booking.id}`)}
                >
                  <div className="p-5 flex flex-col h-full">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="font-bold text-slate-900 line-clamp-1">{booking.campervans?.name}</h3>
                        <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                          <MapPin className="h-3 w-3" />
                          {booking.campervans?.location || "Algarve, Portugal"}
                        </p>
                      </div>
                      <Badge variant="outline" className={cn(
                        "text-[10px] font-bold px-2 py-0 h-5",
                        booking.status === 'confirmed' ? 'border-emerald-200 text-emerald-600 bg-emerald-50' :
                        booking.status === 'pending' ? 'border-orange-200 text-orange-600 bg-orange-50' :
                        'border-slate-200 text-slate-500 bg-slate-50'
                      )}>
                        {booking.status === 'confirmed' ? 'Confirmé' :
                         booking.status === 'pending' ? 'Attente' :
                         booking.status}
                      </Badge>
                    </div>

                    <div className="space-y-2 mb-6">
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <Calendar className="h-4 w-4 opacity-40" />
                        <span>{new Date(booking.start_date).toLocaleDateString()} — {new Date(booking.end_date).toLocaleDateString()}</span>
                      </div>
                    </div>

                    <div className="mt-auto pt-4 border-t border-slate-50 flex items-center justify-between">
                      <span className="text-xs font-bold text-primary">Détails de réservation</span>
                      <ChevronRight className="h-4 w-4 text-slate-300" />
                    </div>
                  </div>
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
