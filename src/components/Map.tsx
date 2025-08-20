import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { UserLocation, TouristPlace } from '../types';

// Fix for default markers in Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface MapProps {
  userLocation: UserLocation;
  places: TouristPlace[];
  searchRadius: number;
}

const Map: React.FC<MapProps> = ({ userLocation, places, searchRadius }) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<L.Map | null>(null);

  useEffect(() => {
    if (mapRef.current && !mapInstance.current) {
      // Initialize map
      mapInstance.current = L.map(mapRef.current).setView([userLocation.lat, userLocation.lng], 15);

      // Add OpenStreetMap tile layer
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }).addTo(mapInstance.current);
    }
  }, []);

  useEffect(() => {
    if (mapInstance.current) {
      // Clear existing markers
      mapInstance.current.eachLayer((layer) => {
        if (layer instanceof L.Marker) {
          mapInstance.current!.removeLayer(layer);
        }
      });

      // Add user location marker (blue)
      const userIcon = L.divIcon({
        className: 'user-marker',
        html: `<div style="background-color: #3b82f6; width: 20px; height: 20px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 6px rgba(0,0,0,0.3);"></div>`,
        iconSize: [20, 20],
        iconAnchor: [10, 10]
      });

      L.marker([userLocation.lat, userLocation.lng], { icon: userIcon })
        .addTo(mapInstance.current)
        .bindPopup('<b>Lokasi Anda</b>')
        .openPopup();

      // Add search radius circle
      L.circle([userLocation.lat, userLocation.lng], {
        radius: searchRadius,
        color: '#3b82f6',
        fillColor: '#3b82f6',
        fillOpacity: 0.1
      }).addTo(mapInstance.current);

      // Add tourist places markers
      places.forEach((place) => {
        const categoryColors: { [key: string]: string } = {
          museum: '#8b5cf6',
          park: '#10b981',
          restaurant: '#f59e0b',
          historical: '#ef4444',
          entertainment: '#ec4899',
          shopping: '#06b6d4'
        };

        const markerIcon = L.divIcon({
          className: 'place-marker',
          html: `<div style="background-color: ${categoryColors[place.category] || '#6b7280'}; width: 16px; height: 16px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>`,
          iconSize: [16, 16],
          iconAnchor: [8, 8]
        });

        L.marker([place.lat, place.lng], { icon: markerIcon })
          .addTo(mapInstance.current!)
          .bindPopup(`
            <div class="p-2">
              <h3 class="font-semibold text-gray-800">${place.name}</h3>
              <p class="text-sm text-gray-600">${place.address}</p>
              <p class="text-sm font-medium text-blue-600">${place.distance < 1000 ? `${Math.round(place.distance)}m` : `${(place.distance / 1000).toFixed(1)}km`}</p>
            </div>
          `);
      });

      // Adjust map bounds to show all places
      if (places.length > 0) {
        const group = new L.FeatureGroup([
          L.marker([userLocation.lat, userLocation.lng]),
          ...places.map(place => L.marker([place.lat, place.lng]))
        ]);
        mapInstance.current.fitBounds(group.getBounds().pad(0.1));
      }
    }
  }, [userLocation, places, searchRadius]);

  return <div ref={mapRef} className="w-full h-full" />;
};

export default Map;