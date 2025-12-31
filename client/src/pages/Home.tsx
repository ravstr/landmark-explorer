import { useState, useCallback } from "react";
import Map from "@/components/Map";
import Header from "@/components/Header";
import InfoPanel from "@/components/InfoPanel";
import LandmarkDetail from "@/components/LandmarkDetail";
import ErrorNotification from "@/components/ErrorNotification";
import { Button } from "@/components/ui/button";
import { Landmark } from "@/types";
import useGeolocation from "@/hooks/useGeolocation";
import useSavedLandmarks from "@/hooks/useSavedLandmarks";

export default function Home() {
  const [mapCenter, setMapCenter] = useState<[number, number]>([37.7749, -122.4194]); // Default: San Francisco
  const [mapZoom, setMapZoom] = useState<number>(13);
  const [mapBounds, setMapBounds] = useState<[[number, number], [number, number]] | null>(null);
  const [selectedLandmark, setSelectedLandmark] = useState<Landmark | null>(null);
  const [isPanelVisible, setIsPanelVisible] = useState<boolean>(true);
  const [isPanelExpanded, setIsPanelExpanded] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [itineraryLandmarks, setItineraryLandmarks] = useState<Landmark[]>([]);
  const [isItineraryMode, setIsItineraryMode] = useState<boolean>(false);
  
  const { getCurrentPosition, isLoading: isGeoLoading, error: geoError } = useGeolocation();
  const { savedLandmarks, isLandmarkSaved, toggleSaveLandmark } = useSavedLandmarks();

  const handleToggleItineraryLandmark = useCallback((landmark: Landmark) => {
    setItineraryLandmarks(prev => {
      const exists = prev.some(l => l.pageid === landmark.pageid);
      if (exists) {
        return prev.filter(l => l.pageid !== landmark.pageid);
      }
      return [...prev, landmark];
    });
  }, []);

  const handleClearItinerary = useCallback(() => {
    setItineraryLandmarks([]);
    setIsItineraryMode(false);
  }, []);

  const handleStartItinerary = useCallback(() => {
    if (itineraryLandmarks.length >= 2) {
      setIsItineraryMode(true);
    }
  }, [itineraryLandmarks]);

  const handleMapMove = (center: [number, number], zoom: number, bounds: [[number, number], [number, number]]) => {
    setMapCenter(center);
    setMapZoom(zoom);
    setMapBounds(bounds);
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    // Search logic is implemented in the Map component
  };

  const handleSelectLandmark = (landmark: Landmark) => {
    setSelectedLandmark(landmark);
  };

  const handleCloseLandmarkDetail = () => {
    setSelectedLandmark(null);
  };

  const handleGeolocation = async () => {
    try {
      const position = await getCurrentPosition();
      if (position) {
        setMapCenter([position.coords.latitude, position.coords.longitude]);
        setMapZoom(15);
      }
    } catch (error) {
      setErrorMessage("Unable to access your location. Please check your permissions.");
      setTimeout(() => setErrorMessage(null), 5000);
    }
  };

  const togglePanel = () => {
    if (window.innerWidth >= 768) {
      setIsPanelVisible(!isPanelVisible);
    } else {
      setIsPanelExpanded(!isPanelExpanded);
    }
  };

  return (
    <div className="relative h-screen w-screen overflow-hidden">
      <Header 
        onSearch={handleSearch} 
        onGeolocation={handleGeolocation} 
        onTogglePanel={togglePanel} 
        isGeoLoading={isGeoLoading}
      />
      
      <Map 
        center={mapCenter}
        zoom={mapZoom}
        onMapMove={handleMapMove}
        onSelectLandmark={handleSelectLandmark}
        searchQuery={searchQuery}
        itineraryLandmarks={isItineraryMode ? itineraryLandmarks : []}
      />
      
      <InfoPanel
        mapBounds={mapBounds}
        mapCenter={mapCenter}
        onSelectLandmark={handleSelectLandmark}
        isPanelVisible={isPanelVisible}
        isPanelExpanded={isPanelExpanded}
        onTogglePanel={togglePanel}
        savedLandmarks={savedLandmarks}
        isLandmarkSaved={isLandmarkSaved}
        onToggleSaveLandmark={toggleSaveLandmark}
        itineraryLandmarks={itineraryLandmarks}
        onToggleItineraryLandmark={handleToggleItineraryLandmark}
        onStartItinerary={handleStartItinerary}
        onClearItinerary={handleClearItinerary}
        isItineraryMode={isItineraryMode}
      />
      
      {selectedLandmark && (
        <LandmarkDetail 
          landmark={selectedLandmark} 
          onClose={handleCloseLandmarkDetail}
          isSaved={isLandmarkSaved(selectedLandmark.pageid)}
          onToggleSave={toggleSaveLandmark}
        />
      )}
      
      {errorMessage && (
        <ErrorNotification 
          message={errorMessage} 
          onClose={() => setErrorMessage(null)} 
        />
      )}
      
      {!isPanelVisible && (
        <Button
          onClick={() => setIsPanelVisible(true)}
          className="hidden md:flex fixed top-20 right-4 z-20 bg-blue-600 hover:bg-blue-700 text-white shadow-lg rounded-full w-12 h-12 items-center justify-center"
          data-testid="button-show-panel"
          aria-label="Show landmarks panel"
        >
          <i className="material-icons">menu_open</i>
        </Button>
      )}
    </div>
  );
}
