import { Plus, Edit, Eye, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Campervan } from "@/hooks/useCampervans";
import { useNavigate } from "react-router-dom";

interface CampervanManagementProps {
  campervans: Campervan[];
}

const CampervanManagement = ({ campervans }: CampervanManagementProps) => {
  const navigate = useNavigate();

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Mes camping-cars</h2>
        <Button onClick={() => navigate("/add-campervan")}>
          <Plus className="w-4 h-4 mr-2" />
          Ajouter un camping-car
        </Button>
      </div>

      {campervans.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground mb-4">
              Vous n'avez pas encore de camping-car
            </p>
            <Button onClick={() => navigate("/add-campervan")}>
              <Plus className="w-4 h-4 mr-2" />
              Ajouter votre premier camping-car
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {campervans.map((campervan) => (
            <Card key={campervan.id} className="overflow-hidden">
              <img
                src={campervan.main_photo_url || "/placeholder.svg"}
                alt={campervan.name}
                className="w-full h-48 object-cover"
                onError={(e) => {
                  e.currentTarget.src = "/placeholder.svg";
                }}
              />
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg">{campervan.name}</CardTitle>
                    <p className="text-sm text-muted-foreground">
                      {campervan.brand} {campervan.model} ({campervan.year})
                    </p>
                  </div>
                  <Badge variant={campervan.is_active ? "default" : "secondary"}>
                    {campervan.is_active ? "Actif" : "Inactif"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex items-center text-sm text-muted-foreground">
                  <MapPin className="w-4 h-4 mr-2" />
                  {campervan.location_city}, {campervan.location_country}
                </div>
                <p className="text-lg font-bold">{campervan.price_per_day}€/jour</p>
                <div className="flex gap-2 mt-4">
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="flex-1"
                    onClick={() => navigate(`/campervans/${campervan.id}`)}
                  >
                    <Eye className="w-4 h-4 mr-2" />
                    Voir
                  </Button>
                  <Button 
                    size="sm" 
                    className="flex-1"
                    onClick={() => navigate(`/edit-campervan/${campervan.id}`)}
                  >
                    <Edit className="w-4 h-4 mr-2" />
                    Modifier
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default CampervanManagement;