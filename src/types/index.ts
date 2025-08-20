export interface UserLocation {
  lat: number;
  lng: number;
}

export interface TouristPlace {
  id: string;
  name: string;
  lat: number;
  lng: number;
  category: Category;
  address: string;
  distance: number;
  rating?: number;
  openingHours?: string;
}

export type Category = 'museum' | 'park' | 'restaurant' | 'historical' | 'entertainment' | 'shopping';