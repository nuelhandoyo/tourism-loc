import React, { useState, useEffect } from 'react';
import { MapPin, Search, Filter, MapIcon, AlertCircle, Loader2 } from 'lucide-react';
import Map from './Map';
import PlacesList from './PlacesList';
import SearchBar from './SearchBar';
import CategoryFilter from './CategoryFilter';
import RadiusSelector from './RadiusSelector';
import { TouristPlace, UserLocation, Category } from '../types';
import { fetchTouristPlaces } from '../services/overpassApi';
import { calculateDistance } from '../utils/distance';

const TourismMap: React.FC = () => {
  const [userLocation, setUserLocation] = useState<UserLocation | null>(null);
  const [places, setPlaces] = useState<TouristPlace[]>([]);
  const [filteredPlaces, setFilteredPlaces] = useState<TouristPlace[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category | 'all'>('all');
  const [displayCount, setDisplayCount] = useState(10);
  const [searchRadius, setSearchRadius] = useState(500);

  // Get user's current location
  useEffect(() => {
    if (navigator.geolocation) {
      setIsLoading(true);
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location: UserLocation = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setUserLocation(location);
          setError(null);
        },
        (error) => {
          console.error('Geolocation error:', error);
          setError('Tidak dapat mengakses lokasi Anda. Pastikan izin lokasi telah diaktifkan.');
          setIsLoading(false);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000
        }
      );
    } else {
      setError('Geolokasi tidak didukung oleh browser Anda.');
    }
  }, []);

  // Fetch tourist places when user location is available
  useEffect(() => {
    if (userLocation) {
      loadTouristPlaces();
    }
  }, [userLocation, searchRadius]);

  // Filter places based on search query and category
  useEffect(() => {
    let filtered = places;

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(place =>
        place.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        place.address.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(place => place.category === selectedCategory);
    }

    setFilteredPlaces(filtered);
    setDisplayCount(10); // Reset display count when filters change
  }, [places, searchQuery, selectedCategory]);

  const loadTouristPlaces = async () => {
    if (!userLocation) return;

    setIsLoading(true);
    try {
      const fetchedPlaces = await fetchTouristPlaces(userLocation.lat, userLocation.lng, searchRadius);
      
      // Calculate distances and sort by distance
      const placesWithDistance = fetchedPlaces.map(place => ({
        ...place,
        distance: calculateDistance(userLocation.lat, userLocation.lng, place.lat, place.lng)
      })).sort((a, b) => a.distance - b.distance);

      setPlaces(placesWithDistance);
      setError(null);
    } catch (error) {
      console.error('Error fetching tourist places:', error);
      setError('Gagal memuat tempat wisata. Silakan coba lagi.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoadMore = () => {
    setDisplayCount(prev => prev + 10);
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  const handleCategoryFilter = (category: Category | 'all') => {
    setSelectedCategory(category);
  };

  const handleRadiusChange = (radius: number) => {
    setSearchRadius(radius);
  };

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md text-center">
          <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Terjadi Kesalahan</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg transition-colors"
          >
            Coba Lagi
          </button>
        </div>
      </div>
    );
  }

  if (isLoading && !userLocation) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-16 w-16 text-blue-500 mx-auto mb-4 animate-spin" />
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Mendeteksi Lokasi</h2>
          <p className="text-gray-600">Mengakses GPS untuk menemukan tempat wisata di sekitar Anda...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <MapIcon className="h-8 w-8 text-blue-500" />
              <h1 className="text-2xl font-bold text-gray-800">Peta Wisata</h1>
            </div>
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <MapPin className="h-4 w-4" />
              <span>Lokasi Terdeteksi</span>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Map Section */}
          <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            <div className="h-96 lg:h-[600px]">
              {userLocation && (
                <Map
                  userLocation={userLocation}
                  places={filteredPlaces}
                  searchRadius={searchRadius}
                />
              )}
            </div>
          </div>

          {/* Places List Section */}
          <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            <div className="p-6 border-b bg-gradient-to-r from-blue-50 to-teal-50">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Tempat Wisata Terdekat</h2>
              
              {/* Search Bar */}
              <SearchBar onSearch={handleSearch} />
              
              {/* Radius Selector */}
              <RadiusSelector
                selectedRadius={searchRadius}
                onRadiusChange={handleRadiusChange}
              />
              
              {/* Category Filter */}
              <CategoryFilter
                selectedCategory={selectedCategory}
                onCategoryChange={handleCategoryFilter}
              />
            </div>

            <div className="p-6">
              {isLoading ? (
                <div className="text-center py-8">
                  <Loader2 className="h-8 w-8 text-blue-500 mx-auto mb-2 animate-spin" />
                  <p className="text-gray-600">Memuat tempat wisata...</p>
                </div>
              ) : (
                <PlacesList
                  places={filteredPlaces.slice(0, displayCount)}
                  onLoadMore={handleLoadMore}
                  hasMore={displayCount < filteredPlaces.length}
                  totalCount={filteredPlaces.length}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TourismMap;