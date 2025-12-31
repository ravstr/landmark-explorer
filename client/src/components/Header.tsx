import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tooltip } from "@/components/ui/tooltip";
import { TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

interface HeaderProps {
  onSearch: (query: string) => void;
  onGeolocation: () => void;
  onTogglePanel: () => void;
  isGeoLoading?: boolean;
}

export default function Header({ onSearch, onGeolocation, onTogglePanel, isGeoLoading = false }: HeaderProps) {
  const [searchText, setSearchText] = useState("");
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(searchText);
  };
  
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      onSearch(searchText);
    }
  };
  
  const toggleMobileSearch = () => {
    setShowMobileSearch(!showMobileSearch);
  };

  return (
    <header className="absolute top-0 left-0 right-0 z-10 bg-white shadow-md px-4 py-2 flex items-center justify-between">
      <div className="flex items-center">
        <i className="material-icons text-primary mr-2">explore</i>
        <h1 className="text-xl font-semibold text-gray-800">Landmark Explorer</h1>
      </div>
      
      <div className="flex items-center gap-2">
        {/* Desktop Search */}
        <div className="hidden md:flex relative">
          <form onSubmit={handleSearchSubmit}>
            <div className="relative">
              <Input
                type="text"
                placeholder="Search for a place..."
                className="pr-10 w-64"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                onKeyDown={handleKeyDown}
              />
              <button 
                type="submit" 
                className="absolute right-3 top-2.5"
                aria-label="Search"
              >
                <i className="material-icons text-gray-400">search</i>
              </button>
            </div>
          </form>
        </div>
        
        {/* Mobile Search Button */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button 
              variant="ghost" 
              size="icon"
              className="md:hidden"
              onClick={toggleMobileSearch}
              aria-label="Search"
            >
              <i className="material-icons text-gray-700">search</i>
            </Button>
          </TooltipTrigger>
          <TooltipContent>Search</TooltipContent>
        </Tooltip>
        
        {/* My Location Button */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button 
              variant="ghost" 
              size="icon"
              onClick={onGeolocation}
              aria-label="My Location"
              disabled={isGeoLoading}
            >
              {isGeoLoading ? (
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
              ) : (
                <i className="material-icons text-gray-700">my_location</i>
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent>My Location</TooltipContent>
        </Tooltip>
        
        {/* Toggle Panel Button (Mobile) */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button 
              variant="ghost" 
              size="icon"
              className="md:hidden"
              onClick={onTogglePanel}
              aria-label="Toggle panel"
            >
              <i className="material-icons text-gray-700">info</i>
            </Button>
          </TooltipTrigger>
          <TooltipContent>Information</TooltipContent>
        </Tooltip>
      </div>
      
      {/* Mobile Search Bar */}
      {showMobileSearch && (
        <div className="absolute top-full left-0 right-0 bg-white p-2 shadow-md md:hidden z-20">
          <form onSubmit={handleSearchSubmit} className="flex">
            <Input
              type="text"
              placeholder="Search for a place..."
              className="w-full"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              autoFocus
            />
            <Button type="submit" className="ml-2">
              <i className="material-icons">search</i>
            </Button>
          </form>
        </div>
      )}
    </header>
  );
}
