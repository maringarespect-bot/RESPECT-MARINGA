
export interface Business {
  id: string;
  name: string;
  address: string;
  description: string;
  category: string;
  imageUrl?: string;
  location: {
    lat: number;
    lng: number;
  };
  createdAt: number;
}

export interface GeolocationState {
  lat: number;
  lng: number;
  error?: string;
}
