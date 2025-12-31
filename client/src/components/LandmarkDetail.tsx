import { useState } from "react";
import { Landmark } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { apiRequest } from "@/lib/queryClient";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface LandmarkDetailProps {
  landmark: Landmark;
  onClose: () => void;
  isSaved?: boolean;
  onToggleSave?: (landmark: Landmark) => void;
}

export default function LandmarkDetail({ landmark, onClose, isSaved = false, onToggleSave }: LandmarkDetailProps) {
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [summaryError, setSummaryError] = useState<string | null>(null);

  const handleOpenWikipedia = () => {
    window.open(landmark.url, "_blank");
  };

  const handleOpenGoogleMaps = () => {
    const url = `https://www.google.com/maps/search/?api=1&query=${landmark.lat},${landmark.lon}`;
    window.open(url, "_blank");
  };

  const handleGenerateSummary = async () => {
    setIsGenerating(true);
    setSummaryError(null);
    
    try {
      const response = await apiRequest("POST", "/api/landmarks/summary", {
        title: landmark.title,
        description: landmark.description,
        url: landmark.url,
      });
      const data = await response.json();
      setAiSummary(data.summary);
    } catch (error) {
      console.error("Error generating summary:", error);
      setSummaryError("Unable to generate summary. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-20 flex items-start justify-center pt-16 md:pt-20 px-4 overflow-y-auto">
      <Card className="bg-white max-w-lg w-full rounded-lg overflow-hidden shadow-xl mb-8">
        <div className="relative h-48">
          {landmark.image ? (
            <img 
              src={landmark.image} 
              alt={landmark.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gray-200">
              <i className="material-icons text-gray-400 text-5xl">photo</i>
            </div>
          )}
          
          {onToggleSave && (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button 
                    className={`absolute top-4 left-4 rounded-full p-2 shadow-lg transition-all ${
                      isSaved 
                        ? 'bg-yellow-500 text-white hover:bg-yellow-600' 
                        : 'bg-white/90 text-gray-700 hover:bg-white'
                    }`}
                    onClick={() => onToggleSave(landmark)}
                    variant="ghost"
                    size="icon"
                    data-testid={`button-save-detail-${landmark.pageid}`}
                  >
                    <i className="material-icons">{isSaved ? 'bookmark' : 'bookmark_border'}</i>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{isSaved ? 'Remove from saved' : 'Save landmark'}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}
          
          <Button 
            className="absolute top-4 right-4 bg-black bg-opacity-50 rounded-full p-2 text-white hover:bg-opacity-70"
            onClick={onClose}
            variant="ghost"
            size="icon"
          >
            <i className="material-icons">close</i>
          </Button>
        </div>
        
        <CardContent className="p-5">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">{landmark.title}</h2>
          
          {landmark.address && (
            <div className="flex items-center mb-4">
              <i className="material-icons text-primary mr-2">place</i>
              <span className="text-gray-600">{landmark.address}</span>
            </div>
          )}
          
          <p className="text-gray-700 mb-4">{landmark.description}</p>
          
          {landmark.categories && landmark.categories.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {landmark.categories.map((category, index) => (
                <Badge key={index} variant="secondary" className="bg-blue-100 text-blue-800 hover:bg-blue-200">
                  {category}
                </Badge>
              ))}
            </div>
          )}
          
          <div className="border border-purple-200 rounded-lg p-4 mb-5 bg-gradient-to-r from-purple-50/50 to-blue-50/50">
            <div className="flex items-center gap-2 mb-3">
              <i className="material-icons text-purple-600 text-lg">auto_awesome</i>
              <span className="text-sm font-semibold text-purple-700">AI Insights</span>
            </div>
            
            {aiSummary ? (
              <p className="text-gray-700 text-sm leading-relaxed">{aiSummary}</p>
            ) : (
              <>
                {summaryError && (
                  <p className="text-red-600 text-sm mb-2">{summaryError}</p>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleGenerateSummary}
                  disabled={isGenerating}
                  className="text-purple-600 hover:text-purple-700 hover:bg-purple-100 p-0 h-auto font-normal"
                  data-testid="button-generate-summary"
                >
                  {isGenerating ? (
                    <span className="flex items-center gap-2">
                      <div className="w-3 h-3 border-2 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
                      Generating travel insights...
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-sm">
                      <i className="material-icons text-base">{summaryError ? 'refresh' : 'add'}</i>
                      {summaryError ? 'Try again' : 'Generate AI travel summary'}
                    </span>
                  )}
                </Button>
              </>
            )}
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Button 
              variant="outline"
              onClick={handleOpenGoogleMaps}
              data-testid="button-open-google-maps"
              className="border-green-300 text-green-700 hover:bg-green-50"
            >
              <i className="material-icons mr-2 text-lg">map</i>
              View on Google Maps
            </Button>
            <Button 
              className="bg-primary text-white hover:bg-primary/90"
              onClick={handleOpenWikipedia}
              data-testid="button-open-wikipedia"
            >
              <i className="material-icons mr-2 text-lg">open_in_new</i>
              Read on Wikipedia
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
