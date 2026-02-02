import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface VirtualTour {
  id: string;
  campervan_id: string;
  title: string;
  description: string | null;
  is_active: boolean;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
}

export interface VirtualTourScene {
  id: string;
  tour_id: string;
  title: string;
  description: string | null;
  photo_url: string;
  thumbnail_url: string | null;
  scene_order: number;
  initial_view_heading: number;
  initial_view_pitch: number;
  initial_view_zoom: number;
  created_at: string;
}

export interface VirtualTourHotspot {
  id: string;
  scene_id: string;
  target_scene_id: string | null;
  hotspot_type: string;
  title: string | null;
  description: string | null;
  pitch: number;
  yaw: number;
  icon: string;
  external_url: string | null;
  created_at: string;
}

export interface VirtualTourWithScenes extends VirtualTour {
  scenes: (VirtualTourScene & { hotspots: VirtualTourHotspot[] })[];
}

export function useVirtualTour(tourId: string | undefined) {
  return useQuery({
    queryKey: ["virtual-tour", tourId],
    queryFn: async () => {
      if (!tourId) return null;

      const { data: tour, error: tourError } = await supabase
        .from("virtual_tours")
        .select("*")
        .eq("id", tourId)
        .single();

      if (tourError) throw tourError;

      const { data: scenes, error: scenesError } = await supabase
        .from("virtual_tour_scenes")
        .select("*")
        .eq("tour_id", tourId)
        .order("scene_order");

      if (scenesError) throw scenesError;

      const sceneIds = scenes?.map(s => s.id) || [];
      
      let hotspots: VirtualTourHotspot[] = [];
      if (sceneIds.length > 0) {
        const { data: hotspotsData, error: hotspotsError } = await supabase
          .from("virtual_tour_hotspots")
          .select("*")
          .in("scene_id", sceneIds);

        if (hotspotsError) throw hotspotsError;
        hotspots = hotspotsData || [];
      }

      const scenesWithHotspots = scenes?.map(scene => ({
        ...scene,
        hotspots: hotspots.filter(h => h.scene_id === scene.id)
      })) || [];

      return {
        ...tour,
        scenes: scenesWithHotspots
      } as VirtualTourWithScenes;
    },
    enabled: !!tourId
  });
}

export function useVirtualTourByCampervan(campervanId: string | undefined) {
  return useQuery({
    queryKey: ["virtual-tour-by-campervan", campervanId],
    queryFn: async () => {
      if (!campervanId) return null;

      const { data: tour, error } = await supabase
        .from("virtual_tours")
        .select("*")
        .eq("campervan_id", campervanId)
        .eq("is_active", true)
        .maybeSingle();

      if (error) throw error;
      if (!tour) return null;

      // Fetch scenes
      const { data: scenes, error: scenesError } = await supabase
        .from("virtual_tour_scenes")
        .select("*")
        .eq("tour_id", tour.id)
        .order("scene_order");

      if (scenesError) throw scenesError;

      const sceneIds = scenes?.map(s => s.id) || [];
      
      let hotspots: VirtualTourHotspot[] = [];
      if (sceneIds.length > 0) {
        const { data: hotspotsData } = await supabase
          .from("virtual_tour_hotspots")
          .select("*")
          .in("scene_id", sceneIds);

        hotspots = hotspotsData || [];
      }

      const scenesWithHotspots = scenes?.map(scene => ({
        ...scene,
        hotspots: hotspots.filter(h => h.scene_id === scene.id)
      })) || [];

      return {
        ...tour,
        scenes: scenesWithHotspots
      } as VirtualTourWithScenes;
    },
    enabled: !!campervanId
  });
}

export function useCreateVirtualTour() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      campervan_id: string;
      title?: string;
      description?: string;
    }) => {
      const { data: tour, error } = await supabase
        .from("virtual_tours")
        .insert(data)
        .select()
        .single();

      if (error) throw error;
      return tour;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["virtual-tour-by-campervan", data.campervan_id] });
      toast.success("Tour virtuel créé avec succès");
    },
    onError: (error) => {
      toast.error("Erreur lors de la création du tour: " + error.message);
    }
  });
}

export function useAddTourScene() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      tour_id: string;
      title: string;
      description?: string;
      photo_url: string;
      thumbnail_url?: string;
      scene_order?: number;
    }) => {
      const { data: scene, error } = await supabase
        .from("virtual_tour_scenes")
        .insert(data)
        .select()
        .single();

      if (error) throw error;
      return scene;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["virtual-tour", data.tour_id] });
      toast.success("Scène ajoutée avec succès");
    },
    onError: (error) => {
      toast.error("Erreur lors de l'ajout de la scène: " + error.message);
    }
  });
}

export function useAddHotspot() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      scene_id: string;
      target_scene_id?: string;
      hotspot_type: string;
      title?: string;
      description?: string;
      pitch: number;
      yaw: number;
      icon?: string;
      external_url?: string;
    }) => {
      const { data: hotspot, error } = await supabase
        .from("virtual_tour_hotspots")
        .insert(data)
        .select()
        .single();

      if (error) throw error;
      return hotspot;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["virtual-tour"] });
      toast.success("Hotspot ajouté avec succès");
    },
    onError: (error) => {
      toast.error("Erreur lors de l'ajout du hotspot: " + error.message);
    }
  });
}

export function useUploadTourPhoto() {
  return useMutation({
    mutationFn: async ({
      file,
      userId
    }: {
      file: File;
      userId: string;
    }) => {
      const fileExt = file.name.split('.').pop();
      const fileName = `${userId}/${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('virtual-tours')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('virtual-tours')
        .getPublicUrl(fileName);

      return publicUrl;
    },
    onError: (error) => {
      toast.error("Erreur lors de l'upload: " + error.message);
    }
  });
}
