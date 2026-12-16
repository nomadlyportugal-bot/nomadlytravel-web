// Déclaration de types pour Google Maps
declare namespace google.maps {
  export class Map {
    constructor(mapDiv: Element, opts?: MapOptions);
    setCenter(latLng: LatLng | LatLngLiteral): void;
    setZoom(zoom: number): void;
    setOptions(options: MapOptions): void;
    panTo(latLng: LatLng | LatLngLiteral): void;
    panBy(x: number, y: number): void;
    fitBounds(bounds: LatLngBounds | LatLngBoundsLiteral, padding?: number | Padding): void;
    getBounds(): LatLngBounds;
    getCenter(): LatLng;
    getDiv(): Element;
    getZoom(): number;
    setMapTypeId(mapTypeId: MapTypeId): void;
    addListener(eventName: string, handler: Function): MapsEventListener;
  }

  export interface MapOptions {
    center?: LatLng | LatLngLiteral;
    clickableIcons?: boolean;
    disableDefaultUI?: boolean;
    disableDoubleClickZoom?: boolean;
    draggable?: boolean;
    draggableCursor?: string;
    fullscreenControl?: boolean;
    mapTypeControl?: boolean;
    mapTypeId?: MapTypeId;
    maxZoom?: number;
    minZoom?: number;
    restriction?: MapRestriction;
    scrollwheel?: boolean;
    streetViewControl?: boolean;
    styles?: MapTypeStyle[];
    zoom?: number;
    zoomControl?: boolean;
    gestureHandling?: 'cooperative' | 'greedy' | 'none' | 'auto';
  }

  export class LatLng {
    constructor(lat: number, lng: number, noWrap?: boolean);
    lat(): number;
    lng(): number;
    toString(): string;
  }

  export interface LatLngLiteral {
    lat: number;
    lng: number;
  }

  export class LatLngBounds {
    constructor(sw?: LatLng, ne?: LatLng);
    contains(latLng: LatLng): boolean;
    extend(latLng: LatLng): LatLngBounds;
    getCenter(): LatLng;
    getNorthEast(): LatLng;
    getSouthWest(): LatLng;
    isEmpty(): boolean;
    toJSON(): LatLngBoundsLiteral;
    toString(): string;
    union(bounds: LatLngBounds): LatLngBounds;
  }

  export interface LatLngBoundsLiteral {
    east: number;
    north: number;
    south: number;
    west: number;
  }

  export interface Padding {
    bottom: number;
    left: number;
    right: number;
    top: number;
  }

  export class Marker {
    constructor(opts?: MarkerOptions);
    setMap(map: Map | null): void;
    setPosition(latLng: LatLng | LatLngLiteral): void;
    setTitle(title: string): void;
    setLabel(label: string | MarkerLabel): void;
    setIcon(icon: string | Icon | Symbol): void;
    getPosition(): LatLng;
    addListener(eventName: string, handler: Function): MapsEventListener;
    setAnimation(animation: Animation): void;
    setDraggable(draggable: boolean): void;
    setVisible(visible: boolean): void;
  }

  export interface MarkerOptions {
    position: LatLng | LatLngLiteral;
    map?: Map;
    title?: string;
    icon?: string | Icon | Symbol;
    label?: string | MarkerLabel;
    draggable?: boolean;
    clickable?: boolean;
    animation?: Animation;
    visible?: boolean;
  }

  export interface MarkerLabel {
    text: string;
    color?: string;
    fontFamily?: string;
    fontSize?: string;
    fontWeight?: string;
  }

  export interface Icon {
    url: string;
    size?: Size;
    scaledSize?: Size;
    origin?: Point;
    anchor?: Point;
    labelOrigin?: Point;
  }

  export class Point {
    constructor(x: number, y: number);
    x: number;
    y: number;
    equals(other: Point): boolean;
    toString(): string;
  }

  export class Size {
    constructor(width: number, height: number);
    width: number;
    height: number;
    equals(other: Size): boolean;
    toString(): string;
  }

  export class InfoWindow {
    constructor(opts?: InfoWindowOptions);
    close(): void;
    open(map: Map, anchor?: MVCObject): void;
    setContent(content: string | Node): void;
    setPosition(latLng: LatLng | LatLngLiteral): void;
    setZIndex(zIndex: number): void;
  }

  export interface InfoWindowOptions {
    content?: string | Node;
    disableAutoPan?: boolean;
    maxWidth?: number;
    pixelOffset?: Size;
    position?: LatLng | LatLngLiteral;
    zIndex?: number;
  }

  export class Polyline {
    constructor(opts?: PolylineOptions);
    setMap(map: Map | null): void;
    setPath(path: MVCArray<LatLng> | LatLng[] | LatLngLiteral[]): void;
    setOptions(options: PolylineOptions): void;
  }

  export interface PolylineOptions {
    path?: MVCArray<LatLng> | LatLng[] | LatLngLiteral[];
    strokeColor?: string;
    strokeOpacity?: number;
    strokeWeight?: number;
    geodesic?: boolean;
    clickable?: boolean;
    draggable?: boolean;
    editable?: boolean;
    visible?: boolean;
    zIndex?: number;
    map?: Map;
  }

  export class MVCArray<T> {
    constructor(array?: T[]);
    clear(): void;
    forEach(callback: (elem: T, i: number) => void): void;
    getArray(): T[];
    getAt(i: number): T;
    getLength(): number;
    insertAt(i: number, elem: T): void;
    pop(): T;
    push(elem: T): number;
    removeAt(i: number): T;
    setAt(i: number, elem: T): void;
  }

  export interface MapsEventListener {
    remove(): void;
  }

  export class event {
    static addListener(instance: object, eventName: string, handler: Function): MapsEventListener;
    static addDomListener(instance: Element, eventName: string, handler: Function, capture?: boolean): MapsEventListener;
    static clearInstanceListeners(instance: object): void;
  }

  export class NavigationControl {
    constructor(opts?: NavigationControlOptions);
  }

  export interface NavigationControlOptions {
    position?: ControlPosition;
    style?: MapTypeControlStyle;
  }

  export enum ControlPosition {
    BOTTOM_CENTER,
    BOTTOM_LEFT,
    BOTTOM_RIGHT,
    LEFT_BOTTOM,
    LEFT_CENTER,
    LEFT_TOP,
    RIGHT_BOTTOM,
    RIGHT_CENTER,
    RIGHT_TOP,
    TOP_CENTER,
    TOP_LEFT,
    TOP_RIGHT
  }

  export enum MapTypeControlStyle {
    DEFAULT,
    DROPDOWN_MENU,
    HORIZONTAL_BAR
  }

  export enum MapTypeId {
    ROADMAP,
    SATELLITE,
    HYBRID,
    TERRAIN
  }

  export interface MapRestriction {
    latLngBounds: LatLngBounds | LatLngBoundsLiteral;
    strictBounds?: boolean;
  }

  export interface MapTypeStyle {
    elementType?: string;
    featureType?: string;
    stylers: MapTypeStyler[];
  }

  export interface MapTypeStyler {
    [k: string]: string | number | boolean;
  }

  export enum Animation {
    BOUNCE,
    DROP
  }

  export interface MVCObject {
    addListener(eventName: string, handler: Function): MapsEventListener;
  }

  export class Geocoder {
    constructor();
    geocode(request: GeocoderRequest, callback: (results: GeocoderResult[], status: GeocoderStatus) => void): void;
  }

  export interface GeocoderRequest {
    address?: string;
    location?: LatLng | LatLngLiteral;
    bounds?: LatLngBounds | LatLngBoundsLiteral;
    componentRestrictions?: GeocoderComponentRestrictions;
    region?: string;
  }

  export interface GeocoderComponentRestrictions {
    country: string | string[];
  }

  export interface GeocoderResult {
    address_components: GeocoderAddressComponent[];
    formatted_address: string;
    geometry: GeocoderGeometry;
    partial_match: boolean;
    place_id: string;
    postcode_localities: string[];
    types: string[];
  }

  export interface GeocoderAddressComponent {
    long_name: string;
    short_name: string;
    types: string[];
  }

  export interface GeocoderGeometry {
    bounds: LatLngBounds;
    location: LatLng;
    location_type: GeocoderLocationType;
    viewport: LatLngBounds;
  }

  export enum GeocoderLocationType {
    APPROXIMATE,
    GEOMETRIC_CENTER,
    RANGE_INTERPOLATED,
    ROOFTOP
  }

  export enum GeocoderStatus {
    ERROR,
    INVALID_REQUEST,
    OK,
    OVER_QUERY_LIMIT,
    REQUEST_DENIED,
    UNKNOWN_ERROR,
    ZERO_RESULTS
  }

  export namespace places {
    export class Autocomplete {
      constructor(inputField: HTMLInputElement, opts?: AutocompleteOptions);
      addListener(eventName: string, handler: Function): MapsEventListener;
      getPlace(): PlaceResult;
      setBounds(bounds: LatLngBounds | LatLngBoundsLiteral): void;
      setComponentRestrictions(restrictions: ComponentRestrictions): void;
      setTypes(types: string[]): void;
    }

    export interface AutocompleteOptions {
      bounds?: LatLngBounds | LatLngBoundsLiteral;
      componentRestrictions?: ComponentRestrictions;
      placeIdOnly?: boolean;
      strictBounds?: boolean;
      types?: string[];
    }

    export interface ComponentRestrictions {
      country: string | string[];
    }

    export interface PlaceResult {
      address_components?: GeocoderAddressComponent[];
      adr_address?: string;
      formatted_address?: string;
      geometry: PlaceGeometry;
      icon?: string;
      id?: string;
      name?: string;
      place_id?: string;
      reference?: string;
      types?: string[];
      url?: string;
      vicinity?: string;
      formatted_phone_number?: string;
      international_phone_number?: string;
      opening_hours?: OpeningHours;
      photos?: PlacePhoto[];
      price_level?: number;
      rating?: number;
      reviews?: PlaceReview[];
      website?: string;
    }

    export interface PlaceGeometry {
      location: LatLng;
      viewport: LatLngBounds;
    }

    export interface OpeningHours {
      open_now: boolean;
      periods: OpeningPeriod[];
      weekday_text: string[];
    }

    export interface OpeningPeriod {
      open: OpeningHoursTime;
      close?: OpeningHoursTime;
    }

    export interface OpeningHoursTime {
      day: number;
      hours: number;
      minutes: number;
      nextDate: number;
      time: string;
    }

    export interface PlacePhoto {
      height: number;
      html_attributions: string[];
      width: number;
      getUrl(opts: PhotoOptions): string;
    }

    export interface PhotoOptions {
      maxHeight?: number;
      maxWidth?: number;
    }

    export interface PlaceReview {
      author_name: string;
      author_url?: string;
      language: string;
      profile_photo_url: string;
      rating: number;
      relative_time_description: string;
      text: string;
      time: number;
    }
  }

  export interface MapMouseEvent {
    latLng: LatLng;
    placeId?: string;
    stop: () => void;
  }
}

declare module '@googlemaps/react-wrapper' {
  interface WrapperProps {
    apiKey: string;
    render?: (status: Status) => React.ReactNode;
    callback?: () => void;
    libraries?: string[];
    children?: React.ReactNode;
  }

  export enum Status {
    LOADING = 'LOADING',
    FAILURE = 'FAILURE',
    SUCCESS = 'SUCCESS',
  }

  export default function Wrapper(props: WrapperProps): JSX.Element;
}

declare module '@googlemaps/js-api-loader' {
  export interface LoaderOptions {
    apiKey: string;
    version?: string;
    libraries?: string[];
    language?: string;
    region?: string;
    channel?: string;
    client?: string;
  }

  export class Loader {
    constructor(options: LoaderOptions);
    load(): Promise<typeof google>;
    loadPromise?: Promise<typeof google>;
  }
}
