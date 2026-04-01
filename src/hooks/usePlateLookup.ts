import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface PlateInfo {
    brand: string;
    model: string;
    year: number;
    fuel_type?: string;
    power?: string;
    transmission?: string;
}

export const usePlateLookup = () => {
    const [isLoading, setIsLoading] = useState(false);
    const { toast } = useToast();

    const lookupPlate = async (plate: string): Promise<PlateInfo | null> => {
        if (!plate || plate.length < 4) return null;

        setIsLoading(true);

        try {
            console.log(`Calling plate-lookup function for: ${plate}`);

            const { data, error } = await supabase.functions.invoke('plate-lookup', {
                body: { plate }
            });

            if (error) {
                console.error("Edge function error:", error);
                return null;
            }

            if (data && !data.error) {
                toast({
                    title: "Véhicule identifié !",
                    description: `${data.brand} ${data.model} (${data.year})`,
                });
                return data as PlateInfo;
            }

            return null;
        } catch (error) {
            console.error("Error lookupPlate:", error);
            return null;
        } finally {
            setIsLoading(false);
        }
    };

    return { lookupPlate, isLoading };
};
