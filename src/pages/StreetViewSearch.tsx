import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from "@/integrations/supabase/client";
import { StreetViewMap } from '@/components/StreetView/StreetViewMap';
import Navbar from '@/components/Navbar';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

export const StreetViewSearch = () => {
    const navigate = useNavigate();
    const { toast } = useToast();
    const [properties, setProperties] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);


    const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "";

    useEffect(() => {
        const fetchProperties = async () => {
            try {
                // Fetch active campervans that have coordinates
                const { data, error } = await supabase
                    .from('campervans')
                    .select('id, name, latitude, longitude, price_per_day, main_photo_url')
                    .eq('is_active', true)
                    .not('latitude', 'is', null)
                    .not('longitude', 'is', null);

                if (error) {
                    throw error;
                }

                if (data) {
                    const mappedProperties = data.map(item => ({
                        id: item.id,
                        lat: Number(item.latitude),
                        lng: Number(item.longitude),
                        price: `${item.price_per_day}€`,
                        title: item.name,
                        area: 0,
                        thumbnailUrl: item.main_photo_url || ''
                    }));
                    setProperties(mappedProperties);
                }
            } catch (err) {
                console.error("Erreur lors de la récupération des propriétés :", err);
                toast({
                    title: "Erreur",
                    description: "Impossible de charger les biens pour la vue Street View.",
                    variant: "destructive"
                });
            } finally {
                setLoading(false);
            }
        };

        fetchProperties();
    }, [toast]);

    const handlePropertyClick = (propertyId: string) => {
        // Navigate to the campervan detail page which now integrates Digital Twin Viewers
        navigate(`/campervans/${propertyId}`);
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-900">
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-white"></div>
            </div>
        );
    }

    if (!GOOGLE_MAPS_API_KEY) {
        return (
            <div className="min-h-screen flex flex-col pt-20. bg-gray-900 text-white items-center justify-center p-4 text-center">
                <h2 className="text-2xl font-bold mb-4">Clé API Google Maps Manquante</h2>
                <p>Veuillez configurer `VITE_GOOGLE_MAPS_API_KEY` dans vos variables d'environnement.</p>
                <Button onClick={() => navigate(-1)} className="mt-8">
                    <ArrowLeft className="mr-2 w-4 h-4" /> Retour
                </Button>
            </div>
        );
    }

    return (
        <div className="relative w-full h-screen">
            {/* Absolute positioning of Navbar overlay */}
            <div className="absolute top-0 left-0 w-full z-50">
                <Navbar />
            </div>
            <div className="pt-16 w-full h-full">
                <StreetViewMap
                    apiKey={GOOGLE_MAPS_API_KEY}
                    properties={properties}
                    onPropertyClick={handlePropertyClick}
                />
            </div>
        </div>
    );
};

export default StreetViewSearch;
