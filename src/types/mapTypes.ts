
// Coordonnées géographiques
export interface Coordinates {
  lat: number;
  lng: number;
}

// Marqueur sur la carte
export interface MapMarker {
  position: Coordinates;
  title?: string;
  label?: string;
  icon?: string;
  id?: string | number;
  animation?: google.maps.Animation;
  clickable?: boolean;
  draggable?: boolean;
  visible?: boolean;
  opacity?: number;
  customInfo?: Record<string, any>;
}

// Options de style pour la carte
export interface MapStyleOptions {
  mapType?: 'roadmap' | 'satellite' | 'hybrid' | 'terrain';
  styles?: google.maps.MapTypeStyle[];
  showControls?: boolean;
  disableDefaultUI?: boolean;
  clickableIcons?: boolean;
  gestureHandling?: 'auto' | 'cooperative' | 'greedy' | 'none';
}

// Options des contrôles de la carte
export interface MapControlOptions {
  mapTypeControl?: boolean;
  zoomControl?: boolean;
  streetViewControl?: boolean;
  fullscreenControl?: boolean;
  controlPosition?: google.maps.ControlPosition;
}

// Options pour les polylines
export interface PolylineOptions {
  path?: Coordinates[];
  color?: string;
  opacity?: number;
  width?: number;
  geodesic?: boolean;
  editable?: boolean;
  animate?: boolean;
  animationSpeed?: number;
}

// Événements de la carte
export interface MapEvents {
  onLoad?: (map: google.maps.Map) => void;
  onBoundsChanged?: (bounds: google.maps.LatLngBounds) => void;
  onCenterChanged?: (center: Coordinates) => void;
  onZoomChanged?: (zoom: number) => void;
  onMarkerAdded?: (marker: google.maps.Marker) => void;
  onMarkerRemoved?: (markerId: string | number) => void;
  onMarkerDragEnd?: (markerId: string | number, newPosition: Coordinates) => void;
}

// Cluster d'options pour les marqueurs groupés
export interface MarkerClusterOptions {
  enabled?: boolean;
  maxZoom?: number;
  gridSize?: number;
  styles?: any[];
}

// Informations sur les limites géographiques
export interface BoundsInfo {
  northEast: Coordinates;
  southWest: Coordinates;
  center: Coordinates;
}
