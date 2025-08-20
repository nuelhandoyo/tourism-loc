import React from 'react';
import { MapPin } from 'lucide-react';

interface RadiusSelectorProps {
  selectedRadius: number;
  onRadiusChange: (radius: number) => void;
}

const RadiusSelector: React.FC<RadiusSelectorProps> = ({ selectedRadius, onRadiusChange }) => {
  const radiusOptions = [
    { value: 500, label: '500m' },
    { value: 1000, label: '1km' },
    { value: 2000, label: '2km' },
    { value: 5000, label: '5km' },
    { value: 10000, label: '10km' }
  ];

  return (
    <div className="mb-4">
      <div className="flex items-center space-x-2 mb-3">
        <MapPin className="h-4 w-4 text-gray-500" />
        <span className="text-sm font-medium text-gray-700">Radius Pencarian:</span>
      </div>
      
      <div className="flex flex-wrap gap-2">
        {radiusOptions.map((option) => (
          <button
            key={option.value}
            onClick={() => onRadiusChange(option.value)}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              selectedRadius === option.value
                ? 'bg-green-500 text-white'
                : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
      
      <p className="text-xs text-gray-500 mt-2">
        Radius saat ini: {selectedRadius < 1000 ? `${selectedRadius}m` : `${selectedRadius/1000}km`}
      </p>
    </div>
  );
};

export default RadiusSelector;