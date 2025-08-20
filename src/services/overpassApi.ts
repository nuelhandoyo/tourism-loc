import { TouristPlace, Category } from '../types';

const OVERPASS_API_URL = 'https://overpass-api.de/api/interpreter';

interface OverpassElement {
  type: 'node' | 'way' | 'relation';
  id: number;
  lat?: number;
  lon?: number;
  tags?: { [key: string]: string };
  center?: { lat: number; lon: number };
}

interface OverpassResponse {
  elements: OverpassElement[];
}

const getCategoryFromTags = (tags: { [key: string]: string }): Category => {
  // Museum
  if (tags.tourism === 'museum' || tags.amenity === 'museum') {
    return 'museum';
  }
  
  // Park/Nature
  if (tags.leisure === 'park' || tags.leisure === 'garden' || tags.tourism === 'zoo' || 
      tags.natural === 'beach' || tags.landuse === 'recreation_ground') {
    return 'park';
  }
  
  // Restaurant/Food
  if (tags.amenity === 'restaurant' || tags.amenity === 'cafe' || tags.amenity === 'fast_food' ||
      tags.amenity === 'bar' || tags.amenity === 'pub' || tags.shop === 'bakery') {
    return 'restaurant';
  }
  
  // Historical
  if (tags.historic || tags.tourism === 'heritage') {
    return 'historical';
  }
  
  // Entertainment
  if (tags.amenity === 'cinema' || tags.amenity === 'theatre' || tags.leisure === 'amusement_arcade' ||
      tags.tourism === 'theme_park' || tags.leisure === 'bowling_alley') {
    return 'entertainment';
  }
  
  // Shopping
  if (tags.shop || tags.amenity === 'marketplace' || tags.tourism === 'information') {
    return 'shopping';
  }
  
  // Default to park for other tourism attractions
  return 'park';
};

const getPlaceName = (tags: { [key: string]: string }): string => {
  return tags.name || tags['name:id'] || tags['name:en'] || '';
};

const getPlaceAddress = (tags: { [key: string]: string }): string => {
  const parts = [];
  
  if (tags['addr:street']) parts.push(tags['addr:street']);
  if (tags['addr:city']) parts.push(tags['addr:city']);
  if (tags['addr:state']) parts.push(tags['addr:state']);
  
  if (parts.length > 0) return parts.join(', ');
  
  // Fallback to other location indicators
  if (tags.place) return tags.place;
  if (tags.suburb) return tags.suburb;
  if (tags.village) return tags.village;
  if (tags.city) return tags.city;
  if (tags.town) return tags.town;
  
  return '';
};

export const fetchTouristPlaces = async (lat: number, lng: number, radius: number): Promise<TouristPlace[]> => {
  const query = `
    [out:json][timeout:25];
    (
      node["tourism"~"^(attraction|museum|zoo|theme_park|aquarium|gallery|heritage)$"](around:${radius},${lat},${lng});
      node["amenity"~"^(restaurant|cafe|bar|pub|cinema|theatre|museum)$"](around:${radius},${lat},${lng});
      node["leisure"~"^(park|garden|amusement_arcade|bowling_alley)$"](around:${radius},${lat},${lng});
      node["historic"](around:${radius},${lat},${lng});
      node["shop"~"^(mall|department_store|bakery)$"](around:${radius},${lat},${lng});
      node["natural"~"^(beach|park)$"](around:${radius},${lat},${lng});
      
      way["tourism"~"^(attraction|museum|zoo|theme_park|aquarium|gallery|heritage)$"](around:${radius},${lat},${lng});
      way["amenity"~"^(restaurant|cafe|bar|pub|cinema|theatre|museum)$"](around:${radius},${lat},${lng});
      way["leisure"~"^(park|garden|amusement_arcade|bowling_alley)$"](around:${radius},${lat},${lng});
      way["historic"](around:${radius},${lat},${lng});
      way["shop"~"^(mall|department_store|bakery)$"](around:${radius},${lat},${lng});
      way["landuse"~"^(recreation_ground)$"](around:${radius},${lat},${lng});
    );
    out center;
  `;

  try {
    const response = await fetch(OVERPASS_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain',
      },
      body: query,
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: OverpassResponse = await response.json();
    
    const places: TouristPlace[] = data.elements
      .filter((element) => element.tags && (element.lat || element.center))
      .map((element) => {
        const tags = element.tags!;
        const elementLat = element.lat || element.center!.lat;
        const elementLng = element.lon || element.center!.lon;
        const name = getPlaceName(tags);
        const address = getPlaceAddress(tags);
        
        // Only return places with complete data (name and address)
        if (!name || !address) {
          return null;
        }
        
        return {
          id: `${element.type}-${element.id}`,
          name: name,
          lat: elementLat,
          lng: elementLng,
          category: getCategoryFromTags(tags),
          address: address,
          distance: 0, // Will be calculated later
          rating: tags.stars ? parseFloat(tags.stars) : undefined,
          openingHours: tags.opening_hours,
        };
      })
      // Remove null entries (incomplete data)
      .filter((place): place is TouristPlace => place !== null)
      // Remove duplicates based on name and approximate location
      .filter((place, index, array) => {
        return array.findIndex(p => 
          p.name === place.name && 
          Math.abs(p.lat - place.lat) < 0.0001 && 
          Math.abs(p.lng - place.lng) < 0.0001
        ) === index;
      });

    // Add some sample data if no results found (for demo purposes)
    if (places.length === 0) {
      const samplePlaces: TouristPlace[] = [
        {
          id: 'sample-1',
          name: 'Taman Kota Bandung',
          lat: lat + 0.002,
          lng: lng + 0.002,
          category: 'park',
          address: 'Jl. Taman Raya No. 15, Bandung',
          distance: 0,
          rating: 4.2,
        },
        {
          id: 'sample-2',
          name: 'Museum Geologi Bandung',
          lat: lat + 0.003,
          lng: lng - 0.001,
          category: 'museum',
          address: 'Jl. Diponegoro No. 57, Bandung',
          distance: 0,
          rating: 4.0,
        },
        {
          id: 'sample-3',
          name: 'Rumah Makan Padang Sederhana',
          lat: lat - 0.001,
          lng: lng + 0.003,
          category: 'restaurant',
          address: 'Jl. Raya Cihampelas No. 123, Bandung',
          distance: 0,
          rating: 4.5,
        },
        {
          id: 'sample-4',
          name: 'Gedung Sate',
          lat: lat + 0.001,
          lng: lng - 0.002,
          category: 'historical',
          address: 'Jl. Diponegoro No. 22, Bandung',
          distance: 0,
          rating: 3.8,
        },
        {
          id: 'sample-5',
          name: 'Paris Van Java Mall',
          lat: lat - 0.002,
          lng: lng - 0.001,
          category: 'shopping',
          address: 'Jl. Sukajadi No. 131-139, Bandung',
          distance: 0,
          rating: 4.1,
        }
      ];
      return samplePlaces;
    }

    return places;
  } catch (error) {
    console.error('Error fetching data from Overpass API:', error);
    
    // Return sample data as fallback
    const samplePlaces: TouristPlace[] = [
      {
        id: 'fallback-1',
        name: 'Taman Kota Bandung',
        lat: lat + 0.002,
        lng: lng + 0.002,
        category: 'park',
        address: 'Jl. Taman Raya No. 15, Bandung',
        distance: 0,
        rating: 4.2,
      },
      {
        id: 'fallback-2',
        name: 'Museum Geologi Bandung',
        lat: lat + 0.003,
        lng: lng - 0.001,
        category: 'museum',
        address: 'Jl. Diponegoro No. 57, Bandung',
        distance: 0,
        rating: 4.0,
      },
      {
        id: 'fallback-3',
        name: 'Rumah Makan Seafood Cianjur',
        lat: lat - 0.001,
        lng: lng + 0.003,
        category: 'restaurant',
        address: 'Jl. Raya Lembang No. 88, Bandung',
        distance: 0,
        rating: 4.3,
      }
    ];
    return samplePlaces;
  }
};