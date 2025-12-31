import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import LandmarkItem from "@/components/LandmarkItem";
import { Landmark } from "@/types";
import useWikipediaLandmarks from "@/hooks/useWikipediaLandmarks";
import { useToast } from "@/hooks/use-toast";

interface InfoPanelProps {
  mapBounds: [[number, number], [number, number]] | null;
  mapCenter: [number, number];
  onSelectLandmark: (landmark: Landmark) => void;
  isPanelVisible: boolean;
  isPanelExpanded: boolean;
  onTogglePanel: () => void;
  savedLandmarks: Landmark[];
  isLandmarkSaved: (pageid: number) => boolean;
  onToggleSaveLandmark: (landmark: Landmark) => void;
  itineraryLandmarks: Landmark[];
  onToggleItineraryLandmark: (landmark: Landmark) => void;
  onStartItinerary: () => void;
  onClearItinerary: () => void;
  isItineraryMode: boolean;
}

type SortOption = "distance" | "name";
type CategoryFilter = "all" | "historic" | "natural" | "cultural" | "religious" | "transport";

const CATEGORY_LABELS: Record<CategoryFilter, string> = {
  all: "All Categories",
  historic: "Historic",
  natural: "Nature & Parks",
  cultural: "Arts & Culture",
  religious: "Religious",
  transport: "Transport",
};

const CATEGORY_KEYWORDS: Record<Exclude<CategoryFilter, "all">, string[]> = {
  historic: ["historic", "history", "heritage", "monument", "memorial", "war", "battle", "ancient", "archaeological"],
  natural: ["park", "garden", "nature", "beach", "mountain", "lake", "river", "forest", "wildlife", "zoo", "botanical"],
  cultural: ["museum", "gallery", "art", "theater", "theatre", "library", "university", "school", "stadium", "arena"],
  religious: ["church", "cathedral", "temple", "mosque", "synagogue", "chapel", "monastery", "shrine", "religious"],
  transport: ["station", "airport", "port", "bridge", "tunnel", "railway", "transit", "ferry"],
};

function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function matchesCategory(landmark: Landmark, category: CategoryFilter): boolean {
  if (category === "all") return true;
  
  const keywords = CATEGORY_KEYWORDS[category];
  const searchText = `${landmark.title} ${landmark.description || ""} ${(landmark.categories || []).join(" ")}`.toLowerCase();
  
  return keywords.some(keyword => searchText.includes(keyword));
}

function formatDistance(km: number): string {
  if (km < 1) {
    return `${Math.round(km * 1000)}m`;
  }
  return `${km.toFixed(1)}km`;
}

export default function InfoPanel({ 
  mapBounds, 
  mapCenter,
  onSelectLandmark, 
  isPanelVisible, 
  isPanelExpanded,
  onTogglePanel,
  savedLandmarks,
  isLandmarkSaved,
  onToggleSaveLandmark,
  itineraryLandmarks,
  onToggleItineraryLandmark,
  onStartItinerary,
  onClearItinerary,
  isItineraryMode
}: InfoPanelProps) {
  const { landmarks, isLoading, error } = useWikipediaLandmarks(mapBounds);
  const [activeTab, setActiveTab] = useState<string>("nearby");
  const [sortBy, setSortBy] = useState<SortOption>("distance");
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const { toast } = useToast();

  const processedLandmarks = useMemo(() => {
    if (!landmarks) return [];
    
    let result = landmarks.map(landmark => ({
      ...landmark,
      distance: calculateDistance(mapCenter[0], mapCenter[1], landmark.lat, landmark.lon)
    }));

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(landmark => 
        landmark.title.toLowerCase().includes(query) ||
        (landmark.description || "").toLowerCase().includes(query)
      );
    }

    if (categoryFilter !== "all") {
      result = result.filter(landmark => matchesCategory(landmark, categoryFilter));
    }

    result.sort((a, b) => {
      if (sortBy === "distance") {
        return (a.distance || 0) - (b.distance || 0);
      }
      return a.title.localeCompare(b.title);
    });

    return result;
  }, [landmarks, mapCenter, sortBy, categoryFilter, searchQuery]);

  const isInItinerary = (pageid: number) => itineraryLandmarks.some(l => l.pageid === pageid);

  const filterControls = (
    <div className="p-2 border-b bg-gray-50 space-y-2">
      <div className="relative">
        <i className="material-icons absolute left-2 top-1/2 -translate-y-1/2 text-gray-400 text-sm">search</i>
        <Input
          type="text"
          placeholder="Search landmarks..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="h-8 pl-8 text-xs"
          data-testid="input-search-landmarks"
        />
      </div>
      <div className="flex gap-2">
        <Select value={sortBy} onValueChange={(v) => setSortBy(v as SortOption)}>
          <SelectTrigger className="flex-1 h-8 text-xs" data-testid="select-sort">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="distance">Nearest First</SelectItem>
            <SelectItem value="name">Name (A-Z)</SelectItem>
          </SelectContent>
        </Select>
        <Select value={categoryFilter} onValueChange={(v) => setCategoryFilter(v as CategoryFilter)}>
          <SelectTrigger className="flex-1 h-8 text-xs" data-testid="select-category">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
              <SelectItem key={value} value={value}>{label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );

  const renderLandmarkList = (landmarkList: Landmark[], emptyMessage: string, showDistance: boolean = false) => (
    <>
      {landmarkList.length === 0 ? (
        <div className="p-4 text-center">
          <i className="material-icons text-gray-400 text-5xl mb-2">
            {activeTab === "saved" ? "bookmark_border" : "location_off"}
          </i>
          <p className="text-gray-600">{emptyMessage}</p>
        </div>
      ) : (
        <div className="overflow-y-auto landmark-scrollbar">
          {landmarkList.map((landmark: Landmark) => (
            <LandmarkItem 
              key={landmark.pageid} 
              landmark={landmark}
              onSelect={onSelectLandmark}
              isSaved={isLandmarkSaved(landmark.pageid)}
              onToggleSave={onToggleSaveLandmark}
              distanceText={showDistance && landmark.distance ? formatDistance(landmark.distance) : undefined}
            />
          ))}
        </div>
      )}
    </>
  );

  const renderItineraryList = () => (
    <div className="flex flex-col h-full">
      {isItineraryMode && (
        <div className="p-3 bg-green-50 border-b border-green-200">
          <div className="flex items-center gap-2 text-green-700">
            <i className="material-icons text-sm">directions_walk</i>
            <span className="text-sm font-medium">Route active - {itineraryLandmarks.length} stops</span>
          </div>
        </div>
      )}
      
      <div className="p-3 border-b bg-gray-50">
        <p className="text-xs text-gray-600 mb-2">Select landmarks to include in your walking tour:</p>
        <div className="flex gap-2">
          <Button
            size="sm"
            onClick={onStartItinerary}
            disabled={itineraryLandmarks.length < 2}
            className="flex-1 bg-blue-600 hover:bg-blue-700"
            data-testid="button-start-itinerary"
          >
            <i className="material-icons mr-1 text-sm">route</i>
            Plan Route ({itineraryLandmarks.length})
          </Button>
          {(itineraryLandmarks.length > 0 || isItineraryMode) && (
            <Button
              size="sm"
              variant="outline"
              onClick={onClearItinerary}
              data-testid="button-clear-itinerary"
            >
              <i className="material-icons text-sm">clear</i>
            </Button>
          )}
        </div>
        {isItineraryMode && itineraryLandmarks.length >= 2 && (
          <div className="flex gap-2 mt-2">
            <Button
              size="sm"
              variant="outline"
              className="flex-1 border-green-300 text-green-700 hover:bg-green-50"
              onClick={() => {
                const origin = `${itineraryLandmarks[0].lat},${itineraryLandmarks[0].lon}`;
                const destination = `${itineraryLandmarks[itineraryLandmarks.length - 1].lat},${itineraryLandmarks[itineraryLandmarks.length - 1].lon}`;
                const waypoints = itineraryLandmarks.slice(1, -1)
                  .map(l => `${l.lat},${l.lon}`)
                  .join('|');
                let url = `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}&travelmode=walking`;
                if (waypoints) {
                  url += `&waypoints=${encodeURIComponent(waypoints)}`;
                }
                window.open(url, '_blank');
              }}
              data-testid="button-export-google-maps"
            >
              <i className="material-icons mr-1 text-sm">map</i>
              View on Google Maps
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="flex-1 border-purple-300 text-purple-700 hover:bg-purple-50"
              onClick={async () => {
                const origin = `${itineraryLandmarks[0].lat},${itineraryLandmarks[0].lon}`;
                const destination = `${itineraryLandmarks[itineraryLandmarks.length - 1].lat},${itineraryLandmarks[itineraryLandmarks.length - 1].lon}`;
                const waypoints = itineraryLandmarks.slice(1, -1)
                  .map(l => `${l.lat},${l.lon}`)
                  .join('|');
                let url = `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}&travelmode=walking`;
                if (waypoints) {
                  url += `&waypoints=${encodeURIComponent(waypoints)}`;
                }
                
                const stopNames = itineraryLandmarks.map((l, i) => `${i + 1}. ${l.title}`).join('\n');
                const shareText = `Walking Tour:\n${stopNames}`;
                
                if (navigator.share) {
                  try {
                    await navigator.share({
                      title: 'My Walking Tour',
                      text: shareText,
                      url: url,
                    });
                  } catch (err) {
                    if ((err as Error).name !== 'AbortError') {
                      await navigator.clipboard.writeText(url);
                      toast({ title: "Link copied!", description: "Itinerary link copied to clipboard" });
                    }
                  }
                } else {
                  await navigator.clipboard.writeText(url);
                  toast({ title: "Link copied!", description: "Itinerary link copied to clipboard" });
                }
              }}
              data-testid="button-share-itinerary"
            >
              <i className="material-icons mr-1 text-sm">share</i>
              Share
            </Button>
          </div>
        )}
      </div>
      
      <div className="flex-1 overflow-y-auto">
        {savedLandmarks.length === 0 ? (
          <div className="p-4 text-center">
            <i className="material-icons text-gray-400 text-4xl mb-2">bookmark_border</i>
            <p className="text-gray-600 text-sm">Save some landmarks first to create an itinerary.</p>
          </div>
        ) : (
          savedLandmarks.map((landmark) => (
            <label
              key={landmark.pageid}
              className={`p-3 border-b border-gray-100 flex items-center gap-3 cursor-pointer hover:bg-gray-50 ${
                isInItinerary(landmark.pageid) ? 'bg-blue-50' : ''
              }`}
            >
              <Checkbox
                checked={isInItinerary(landmark.pageid)}
                onCheckedChange={() => onToggleItineraryLandmark(landmark)}
                data-testid={`checkbox-itinerary-${landmark.pageid}`}
              />
              {isInItinerary(landmark.pageid) && (
                <div className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold">
                  {itineraryLandmarks.findIndex(l => l.pageid === landmark.pageid) + 1}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <h4 className="font-medium text-sm truncate">{landmark.title}</h4>
                <p className="text-xs text-gray-500 truncate">{landmark.description}</p>
              </div>
            </label>
          ))
        )}
      </div>
    </div>
  );

  const desktopPanel = (
    <div 
      className={`bg-white shadow-lg absolute top-16 right-0 bottom-0 w-96 z-10 transform transition-all duration-300 md:translate-x-0 ${
        isPanelVisible ? 'hidden md:block' : 'hidden'
      }`}
    >
      <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gradient-to-r from-blue-500 to-blue-600 text-white">
        <h2 className="text-lg font-semibold flex items-center">
          <i className="material-icons mr-2">explore</i>
          Landmarks
        </h2>
        <Button 
          variant="ghost" 
          size="icon"
          onClick={onTogglePanel}
          aria-label="Close panel"
          className="text-white hover:bg-blue-700/20"
          data-testid="button-close-panel"
        >
          <i className="material-icons">close</i>
        </Button>
      </div>
      
      <Tabs value={activeTab} onValueChange={setActiveTab} className="h-[calc(100%-60px)] flex flex-col">
        <TabsList className="grid w-full grid-cols-3 rounded-none border-b">
          <TabsTrigger value="nearby" className="data-[state=active]:bg-blue-50 text-xs" data-testid="tab-nearby">
            <i className="material-icons mr-1 text-sm">place</i>
            Nearby
          </TabsTrigger>
          <TabsTrigger value="saved" className="data-[state=active]:bg-yellow-50 text-xs" data-testid="tab-saved">
            <i className="material-icons mr-1 text-sm">bookmark</i>
            Saved ({savedLandmarks.length})
          </TabsTrigger>
          <TabsTrigger value="itinerary" className="data-[state=active]:bg-green-50 text-xs" data-testid="tab-itinerary">
            <i className="material-icons mr-1 text-sm">route</i>
            Route
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="nearby" className="flex-1 overflow-hidden m-0 flex flex-col">
          {filterControls}
          {isLoading && (
            <div className="p-4 space-y-4">
              <div className="flex items-center justify-center py-6">
                <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
              </div>
              <Skeleton className="h-20 rounded-lg" />
              <Skeleton className="h-20 rounded-lg" />
              <Skeleton className="h-20 rounded-lg" />
            </div>
          )}
          
          {error && (
            <div className="p-4 text-center">
              <i className="material-icons text-red-500 text-5xl mb-2">error</i>
              <p className="text-gray-600">Unable to load landmarks. Please try again later.</p>
              <Button 
                variant="outline" 
                className="mt-2"
                onClick={() => window.location.reload()}
                data-testid="button-retry"
              >
                Retry
              </Button>
            </div>
          )}
          
          {!isLoading && !error && (
            <div className="flex-1 overflow-y-auto">
              {renderLandmarkList(
                processedLandmarks, 
                categoryFilter !== "all" 
                  ? `No ${CATEGORY_LABELS[categoryFilter].toLowerCase()} landmarks found. Try a different category.`
                  : "No landmarks found in this area. Try zooming out or moving the map.",
                true
              )}
            </div>
          )}
        </TabsContent>
        
        <TabsContent value="saved" className="flex-1 overflow-hidden m-0">
          {renderLandmarkList(
            savedLandmarks, 
            "No saved landmarks yet. Tap the bookmark icon on any landmark to save it."
          )}
        </TabsContent>
        
        <TabsContent value="itinerary" className="flex-1 overflow-hidden m-0">
          {renderItineraryList()}
        </TabsContent>
      </Tabs>
    </div>
  );

  const mobilePanel = (
    <div 
      className={`mobile-panel bg-white z-10 ${isPanelExpanded ? 'panel-expanded' : 'panel-collapsed'} md:hidden`}
    >
      <div 
        className="h-12 flex items-center justify-center cursor-pointer bg-gradient-to-r from-blue-500 to-blue-600"
        onClick={onTogglePanel}
      >
        <div className="w-10 h-1 bg-white/50 rounded-full"></div>
      </div>
      <div className="pb-4">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3 rounded-none border-b">
            <TabsTrigger value="nearby" className="data-[state=active]:bg-blue-50 text-xs">
              <i className="material-icons mr-1 text-sm">place</i>
              Nearby
            </TabsTrigger>
            <TabsTrigger value="saved" className="data-[state=active]:bg-yellow-50 text-xs">
              <i className="material-icons mr-1 text-sm">bookmark</i>
              Saved
            </TabsTrigger>
            <TabsTrigger value="itinerary" className="data-[state=active]:bg-green-50 text-xs">
              <i className="material-icons mr-1 text-sm">route</i>
              Route
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="nearby" className="m-0">
            {filterControls}
            {isLoading && (
              <div className="space-y-4 px-4 mt-4">
                <Skeleton className="h-20 rounded-lg" />
                <Skeleton className="h-20 rounded-lg" />
              </div>
            )}
            
            {error && (
              <div className="p-4 text-center">
                <i className="material-icons text-red-500 text-3xl mb-1">error</i>
                <p className="text-gray-600 text-sm">Unable to load landmarks.</p>
              </div>
            )}
            
            {!isLoading && !error && (
              <div className="overflow-y-auto landmark-scrollbar" style={{ maxHeight: 'calc(50vh - 140px)' }}>
                {processedLandmarks.length === 0 ? (
                  <div className="p-4 text-center">
                    <i className="material-icons text-gray-400 text-3xl mb-1">location_off</i>
                    <p className="text-gray-600 text-sm">No landmarks found.</p>
                  </div>
                ) : (
                  processedLandmarks.map((landmark: Landmark) => (
                    <LandmarkItem 
                      key={`mobile-${landmark.pageid}`} 
                      landmark={landmark}
                      onSelect={onSelectLandmark}
                      isSaved={isLandmarkSaved(landmark.pageid)}
                      onToggleSave={onToggleSaveLandmark}
                      distanceText={landmark.distance ? formatDistance(landmark.distance) : undefined}
                    />
                  ))
                )}
              </div>
            )}
          </TabsContent>
          
          <TabsContent value="saved" className="m-0">
            <div className="overflow-y-auto landmark-scrollbar" style={{ maxHeight: 'calc(50vh - 100px)' }}>
              {savedLandmarks.length === 0 ? (
                <div className="p-4 text-center">
                  <i className="material-icons text-gray-400 text-3xl mb-1">bookmark_border</i>
                  <p className="text-gray-600 text-sm">No saved landmarks yet.</p>
                </div>
              ) : (
                savedLandmarks.map((landmark: Landmark) => (
                  <LandmarkItem 
                    key={`mobile-saved-${landmark.pageid}`} 
                    landmark={landmark}
                    onSelect={onSelectLandmark}
                    isSaved={true}
                    onToggleSave={onToggleSaveLandmark}
                  />
                ))
              )}
            </div>
          </TabsContent>
          
          <TabsContent value="itinerary" className="m-0">
            <div style={{ maxHeight: 'calc(50vh - 100px)' }}>
              {renderItineraryList()}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );

  return (
    <>
      {desktopPanel}
      {mobilePanel}
    </>
  );
}
