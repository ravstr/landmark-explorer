import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet-routing-machine";
import { Landmark } from "@/types";
import useWikipediaLandmarks from "@/hooks/useWikipediaLandmarks";

interface MapProps {
  center: [number, number];
  zoom: number;
  onMapMove: (center: [number, number], zoom: number, bounds: [[number, number], [number, number]]) => void;
  onSelectLandmark: (landmark: Landmark) => void;
  searchQuery?: string;
  itineraryLandmarks?: Landmark[];
}

export default function Map({ center, zoom, onMapMove, onSelectLandmark, searchQuery, itineraryLandmarks = [] }: MapProps) {
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.Marker[]>([]);
  const routeControlRef = useRef<L.Routing.Control | null>(null);
  const itineraryMarkersRef = useRef<L.Marker[]>([]);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const [currentBounds, setCurrentBounds] = useState<[[number, number], [number, number]] | null>(null);
  const mapInitializedRef = useRef(false);
  
  const { landmarks, isLoading } = useWikipediaLandmarks(currentBounds);

  useEffect(() => {
    if (mapContainerRef.current && !mapInitializedRef.current) {
      mapInitializedRef.current = true;
      
      const map = L.map(mapContainerRef.current, {
        zoomControl: true,
        attributionControl: true,
        scrollWheelZoom: true,
        dragging: true,
        doubleClickZoom: true,
        touchZoom: true,
        // @ts-ignore
        tap: true
      }).setView(center, zoom);
      
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19
      }).addTo(map);
      
      map.dragging.enable();
      map.touchZoom.enable();
      map.doubleClickZoom.enable();
      map.scrollWheelZoom.enable();
      map.boxZoom.enable();
      map.keyboard.enable();
      
      // @ts-ignore
      if (map.tap) map.tap.enable();
      
      map.on('moveend', () => {
        const center = map.getCenter();
        const bounds = map.getBounds();
        const zoom = map.getZoom();
        
        const northEast = bounds.getNorthEast();
        const southWest = bounds.getSouthWest();
        
        const newBounds: [[number, number], [number, number]] = [
          [southWest.lat, southWest.lng],
          [northEast.lat, northEast.lng]
        ];
        
        setCurrentBounds(newBounds);
        onMapMove([center.lat, center.lng], zoom, newBounds);
      });
      
      mapRef.current = map;
      
      setTimeout(() => {
        if (map) {
          const bounds = map.getBounds();
          const northEast = bounds.getNorthEast();
          const southWest = bounds.getSouthWest();
          
          const initialBounds: [[number, number], [number, number]] = [
            [southWest.lat, southWest.lng],
            [northEast.lat, northEast.lng]
          ];
          
          setCurrentBounds(initialBounds);
        }
      }, 300);
      
      return () => {
        map.remove();
        mapInitializedRef.current = false;
      };
    }
  }, []);

  useEffect(() => {
    if (!mapRef.current || isLoading || !landmarks) return;
    
    markersRef.current.forEach(marker => marker.remove());
    markersRef.current = [];
    
    const createCustomIcon = () => {
      return L.divIcon({
        className: 'landmark-marker',
        html: '<i class="material-icons">place</i>',
        iconSize: [36, 36],
        iconAnchor: [18, 36]
      });
    };
    
    if (Array.isArray(landmarks)) {
      landmarks.forEach((landmark: Landmark) => {
        if (landmark.lat && landmark.lon) {
          const marker = L.marker([landmark.lat, landmark.lon], { 
            icon: createCustomIcon(),
            riseOnHover: true
          }).addTo(mapRef.current!);
          
          marker.bindTooltip(landmark.title, {
            direction: 'top',
            offset: L.point(0, -36)
          });
          
          marker.on('click', () => {
            onSelectLandmark(landmark);
          });
          
          markersRef.current.push(marker);
        }
      });
    }
  }, [landmarks, isLoading, onSelectLandmark]);

  useEffect(() => {
    if (!mapRef.current) return;
    
    itineraryMarkersRef.current.forEach(marker => marker.remove());
    itineraryMarkersRef.current = [];
    
    if (routeControlRef.current) {
      mapRef.current.removeControl(routeControlRef.current);
      routeControlRef.current = null;
    }
    
    if (itineraryLandmarks.length === 0) return;
    
    itineraryLandmarks.forEach((landmark, index) => {
      const numberIcon = L.divIcon({
        className: 'itinerary-marker',
        html: `<div class="itinerary-number">${index + 1}</div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16]
      });
      
      const marker = L.marker([landmark.lat, landmark.lon], {
        icon: numberIcon,
        zIndexOffset: 1000
      }).addTo(mapRef.current!);
      
      marker.bindTooltip(`${index + 1}. ${landmark.title}`, {
        direction: 'top',
        offset: L.point(0, -16)
      });
      
      itineraryMarkersRef.current.push(marker);
    });
    
    if (itineraryLandmarks.length >= 2) {
      const waypoints = itineraryLandmarks.map(l => L.latLng(l.lat, l.lon));
      
      try {
        // @ts-ignore - some options are not in the type definitions
        const routeControl = L.Routing.control({
          waypoints,
          routeWhileDragging: false,
          addWaypoints: false,
          draggableWaypoints: false,
          fitSelectedRoutes: true,
          showAlternatives: false,
          lineOptions: {
            styles: [{ color: '#3b82f6', weight: 4, opacity: 0.8 }],
            extendToWaypoints: true,
            missingRouteTolerance: 0
          },
          createMarker: () => null,
          show: false
        }).addTo(mapRef.current);
        
        routeControlRef.current = routeControl;
        
        const container = routeControl.getContainer();
        if (container) {
          container.style.display = 'none';
        }
      } catch (error) {
        console.error("Error creating route:", error);
      }
    }
  }, [itineraryLandmarks]);

  useEffect(() => {
    if (!mapRef.current || !searchQuery) return;
    
    const searchForPlace = async () => {
      try {
        const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}`);
        const data = await response.json();
        
        if (data && data.length > 0) {
          const { lat, lon } = data[0];
          mapRef.current?.setView([parseFloat(lat), parseFloat(lon)], 14);
        }
      } catch (error) {
        console.error("Error searching for place:", error);
      }
    };
    
    searchForPlace();
  }, [searchQuery]);

  useEffect(() => {
    if (mapRef.current) {
      mapRef.current.setView(center, zoom);
    }
  }, [center, zoom]);

  useEffect(() => {
    const handleResize = () => {
      if (mapRef.current) {
        mapRef.current.invalidateSize();
      }
    };

    window.addEventListener('resize', handleResize);
    
    setTimeout(handleResize, 300);
    
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <div 
      ref={mapContainerRef} 
      className="h-screen w-full" 
      style={{ 
        zIndex: 0,
        touchAction: "manipulation",
      }}
    />
  );
}
