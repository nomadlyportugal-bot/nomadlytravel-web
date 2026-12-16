
import { Itinerary, ItineraryStep, ItineraryTag } from "@/types";

// Itinéraire test : "Merveilles de Provence"
export const sampleItinerary: Itinerary = {
  id: "prov-2023-summer-01",
  title: "Merveilles de Provence",
  short_description: "Un voyage enchanteur à travers la Provence, des champs de lavande d'Aix aux calanques de Marseille en passant par l'histoire romaine d'Arles et les vignobles du Luberon.",
  duration: 5,
  type: "Famille",
  difficulty: "moderate",
  status: "premium",
  thumbnail_url: "https://images.unsplash.com/photo-1595844730298-b960ff98fee0?q=80&w=1470&fm=jpg",
  is_premium: true,
  is_for_children: true,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

export const sampleItinerarySteps: ItineraryStep[] = [
  {
    id: "prov-step-01",
    itinerary_id: "prov-2023-summer-01",
    title: "Découverte d'Aix-en-Provence",
    description: "Commencez votre périple provençal dans la ville élégante d'Aix-en-Provence. Flânez sur le Cours Mirabeau bordé de platanes centenaires, admirez les nombreuses fontaines et explorez le quartier historique Mazarin.",
    day_number: 1,
    step_number: 1,
    latitude: 43.5298,
    longitude: 5.4474,
    location: "Aix-en-Provence",
    type: "visit",
    step_type: "visit",
    media: [
      "https://images.unsplash.com/photo-1590601933866-955428740c80?q=80&w=1473&fm=jpg"
    ],
    image_url: "https://images.unsplash.com/photo-1590601933866-955428740c80?q=80&w=1473&fm=jpg",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: "prov-step-02",
    itinerary_id: "prov-2023-summer-01",
    title: "Les champs de lavande du Luberon",
    description: "Direction le parc naturel régional du Luberon pour une immersion dans les célèbres champs de lavande. Visitez l'abbaye de Sénanque entourée de lavande et le village perché de Gordes classé parmi les plus beaux de France.",
    day_number: 2,
    step_number: 2,
    latitude: 43.9162,
    longitude: 5.2996,
    location: "Gordes, Luberon",
    type: "activity",
    step_type: "activity",
    media: [
      "https://images.unsplash.com/photo-1534787238916-9ba6764efd4f?q=80&w=1631&fm=jpg"
    ],
    image_url: "https://images.unsplash.com/photo-1534787238916-9ba6764efd4f?q=80&w=1631&fm=jpg",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: "prov-step-03",
    itinerary_id: "prov-2023-summer-01",
    title: "Arles et son héritage romain",
    description: "Explorez Arles, ville d'art et d'histoire aux portes de la Camargue. Visitez ses monuments romains exceptionnels comme les arènes et le théâtre antique, inscrits au patrimoine mondial de l'UNESCO.",
    day_number: 3,
    step_number: 3,
    latitude: 43.6767,
    longitude: 4.6277,
    location: "Arles",
    type: "visit",
    step_type: "visit",
    media: [
      "https://images.unsplash.com/photo-1600001833600-524bd1ae39d6?q=80&w=1482&fm=jpg"
    ],
    image_url: "https://images.unsplash.com/photo-1600001833600-524bd1ae39d6?q=80&w=1482&fm=jpg",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: "prov-step-04",
    itinerary_id: "prov-2023-summer-01",
    title: "Les calanques de Marseille et Cassis",
    description: "Terminez votre séjour par une excursion en bateau dans les spectaculaires calanques entre Marseille et Cassis. Ces fjords méditerranéens aux eaux turquoise offrent des paysages à couper le souffle.",
    day_number: 4,
    step_number: 4,
    latitude: 43.2167,
    longitude: 5.5333,
    location: "Cassis",
    type: "activity",
    step_type: "activity",
    media: [
      "https://images.unsplash.com/photo-1592227059338-830b439d4ca2?q=80&w=1470&fm=jpg"
    ],
    image_url: "https://images.unsplash.com/photo-1592227059338-830b439d4ca2?q=80&w=1470&fm=jpg",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
];

export const sampleItineraryTags: ItineraryTag[] = [
  { id: "tag-nature", name: "Nature", created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: "tag-culture", name: "Culture", created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: "tag-gastronomie", name: "Gastronomie", created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: "tag-art", name: "Art & Histoire", created_at: new Date().toISOString(), updated_at: new Date().toISOString() }
];

export const sampleItineraryWithDetails = {
  itinerary: sampleItinerary,
  steps: sampleItinerarySteps,
  tags: sampleItineraryTags
};
