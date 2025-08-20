import React from 'react';
import { Filter } from 'lucide-react';
import { Category } from '../types';

interface CategoryFilterProps {
  selectedCategory: Category | 'all';
  onCategoryChange: (category: Category | 'all') => void;
}

const CategoryFilter: React.FC<CategoryFilterProps> = ({ selectedCategory, onCategoryChange }) => {
  const categories = [
    { value: 'all', label: 'Semua', icon: '🗺️' },
    { value: 'museum', label: 'Museum', icon: '🏛️' },
    { value: 'park', label: 'Taman', icon: '🌳' },
    { value: 'restaurant', label: 'Kuliner', icon: '🍴' },
    { value: 'historical', label: 'Bersejarah', icon: '🏰' },
    { value: 'entertainment', label: 'Hiburan', icon: '🎭' },
    { value: 'shopping', label: 'Belanja', icon: '🛍️' }
  ] as const;

  return (
    <div className="mb-4">
      <div className="flex items-center space-x-2 mb-3">
        <Filter className="h-4 w-4 text-gray-500" />
        <span className="text-sm font-medium text-gray-700">Kategori:</span>
      </div>
      
      <div className="flex flex-wrap gap-2">
        {categories.map((category) => (
          <button
            key={category.value}
            onClick={() => onCategoryChange(category.value)}
            className={`inline-flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              selectedCategory === category.value
                ? 'bg-blue-500 text-white'
                : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
            }`}
          >
            <span>{category.icon}</span>
            <span>{category.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default CategoryFilter;