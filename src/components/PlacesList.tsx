import React from 'react';
import { MapPin, Star, Clock, ChevronDown } from 'lucide-react';
import { TouristPlace } from '../types';

interface PlacesListProps {
  places: TouristPlace[];
  onLoadMore: () => void;
  hasMore: boolean;
  totalCount: number;
}

const PlacesList: React.FC<PlacesListProps> = ({ places, onLoadMore, hasMore, totalCount }) => {
  const getCategoryIcon = (category: string) => {
    const icons: { [key: string]: string } = {
      museum: '🏛️',
      park: '🌳',
      restaurant: '🍴',
      historical: '🏰',
      entertainment: '🎭',
      shopping: '🛍️'
    };
    return icons[category] || '📍';
  };

  const getCategoryColor = (category: string) => {
    const colors: { [key: string]: string } = {
      museum: 'bg-purple-100 text-purple-800',
      park: 'bg-green-100 text-green-800',
      restaurant: 'bg-yellow-100 text-yellow-800',
      historical: 'bg-red-100 text-red-800',
      entertainment: 'bg-pink-100 text-pink-800',
      shopping: 'bg-cyan-100 text-cyan-800'
    };
    return colors[category] || 'bg-gray-100 text-gray-800';
  };

  if (places.length === 0) {
    return (
      <div className="text-center py-8">
        <MapPin className="h-16 w-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-800 mb-2">Tidak ada tempat wisata ditemukan</h3>
        <p className="text-gray-600">Coba ubah filter pencarian atau kategori.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4">
        <p className="text-sm text-gray-600">
          Menampilkan {places.length} dari {totalCount} tempat wisata
        </p>
      </div>

      <div className="space-y-4">
        {places.map((place, index) => (
          <div key={`${place.lat}-${place.lng}-${index}`} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-2">
                  <span className="text-lg">{getCategoryIcon(place.category)}</span>
                  <h3 className="font-semibold text-gray-800 text-lg">{place.name}</h3>
                </div>
                
                <div className="flex items-center space-x-2 mb-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(place.category)}`}>
                    {place.category.charAt(0).toUpperCase() + place.category.slice(1)}
                  </span>
                  {place.rating && (
                    <div className="flex items-center space-x-1">
                      <Star className="h-4 w-4 text-yellow-400 fill-current" />
                      <span className="text-sm font-medium text-gray-700">{place.rating}</span>
                    </div>
                  )}
                </div>

                <div className="flex items-start space-x-2 text-sm text-gray-600 mb-3">
                  <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0" />
                  <span className="flex-1">{place.address}</span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Clock className="h-4 w-4 text-gray-400" />
                    <span className="text-sm font-medium text-blue-600">
                      {place.distance < 1000 
                        ? `${Math.round(place.distance)} meter` 
                        : `${(place.distance / 1000).toFixed(1)} km`}
                    </span>
                  </div>
                  
                  {place.openingHours && (
                    <span className="text-xs text-gray-500">{place.openingHours}</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {hasMore && (
        <div className="mt-6 text-center">
          <button
            onClick={onLoadMore}
            className="inline-flex items-center space-x-2 bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-lg transition-colors font-medium"
          >
            <span>Muat Lebih Banyak</span>
            <ChevronDown className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
};

export default PlacesList;