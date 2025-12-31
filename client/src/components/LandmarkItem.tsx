import { Landmark } from "@/types";
import { Button } from "@/components/ui/button";

interface LandmarkItemProps {
  landmark: Landmark;
  onSelect: (landmark: Landmark) => void;
  isSaved?: boolean;
  onToggleSave?: (landmark: Landmark) => void;
  distanceText?: string;
}

export default function LandmarkItem({ landmark, onSelect, isSaved = false, onToggleSave, distanceText }: LandmarkItemProps) {

  const handleSaveClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onToggleSave) {
      onToggleSave(landmark);
    }
  };

  return (
    <div 
      className="p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors duration-200"
      onClick={() => onSelect(landmark)}
      data-testid={`landmark-item-${landmark.pageid}`}
    >
      <div className="flex items-start gap-3">
        <div className="h-16 w-16 bg-gray-200 rounded-md overflow-hidden flex-shrink-0">
          {landmark.thumbnail ? (
            <img 
              src={landmark.thumbnail} 
              alt={landmark.title}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="h-full w-full flex items-center justify-center bg-gray-200">
              <i className="material-icons text-gray-400">photo</i>
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-medium text-gray-900 truncate">{landmark.title}</h3>
            {onToggleSave && (
              <Button
                variant="ghost"
                size="icon"
                className="flex-shrink-0 h-8 w-8"
                onClick={handleSaveClick}
                data-testid={`button-save-${landmark.pageid}`}
              >
                <i className={`material-icons text-lg ${isSaved ? 'text-yellow-500' : 'text-gray-400'}`}>
                  {isSaved ? 'bookmark' : 'bookmark_border'}
                </i>
              </Button>
            )}
          </div>
          <p className="text-sm text-gray-600 line-clamp-2">{landmark.description}</p>
          {distanceText && (
            <div className="flex items-center gap-1 mt-1">
              <i className="material-icons text-gray-400 text-sm">place</i>
              <span className="text-xs text-gray-500">{distanceText}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
