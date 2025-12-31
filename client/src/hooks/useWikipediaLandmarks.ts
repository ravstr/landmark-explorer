import { useQuery } from "@tanstack/react-query";
import { useState, useEffect, useRef, useMemo } from "react";
import { Landmark } from "@/types";

// Helper to stringify bounds for comparison
function boundsToString(bounds: [[number, number], [number, number]] | null): string {
  if (!bounds) return "";
  return `${bounds[0][0].toFixed(4)},${bounds[0][1].toFixed(4)},${bounds[1][0].toFixed(4)},${bounds[1][1].toFixed(4)}`;
}

// Debounce bounds changes to prevent excessive API calls
function useDebouncedBounds(bounds: [[number, number], [number, number]] | null, delay: number = 500) {
  const [debouncedBounds, setDebouncedBounds] = useState(bounds);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastBoundsStringRef = useRef<string>("");
  
  // Convert bounds to string for stable comparison
  const boundsString = useMemo(() => boundsToString(bounds), [
    bounds?.[0]?.[0], bounds?.[0]?.[1], bounds?.[1]?.[0], bounds?.[1]?.[1]
  ]);

  useEffect(() => {
    // Skip if bounds haven't actually changed
    if (boundsString === lastBoundsStringRef.current) {
      return;
    }
    
    // Clear previous timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Set new timeout
    timeoutRef.current = setTimeout(() => {
      lastBoundsStringRef.current = boundsString;
      setDebouncedBounds(bounds);
    }, delay);

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [boundsString, delay]);

  return debouncedBounds;
}

export default function useWikipediaLandmarks(bounds: [[number, number], [number, number]] | null) {
  // Debounce bounds to prevent excessive API calls during map navigation
  const debouncedBounds = useDebouncedBounds(bounds, 500);
  
  const queryKey = debouncedBounds 
    ? ['/api/landmarks', JSON.stringify(debouncedBounds)] 
    : ['landmarks-disabled'];
  
  const queryUrl = debouncedBounds 
    ? `/api/landmarks?bounds=${encodeURIComponent(JSON.stringify(debouncedBounds))}`
    : null;
  
  const { data, isLoading, error, isFetching } = useQuery<Landmark[]>({
    queryKey,
    queryFn: async () => {
      if (!queryUrl) return [];
      const response = await fetch(queryUrl);
      if (!response.ok) {
        throw new Error('Failed to fetch landmarks');
      }
      return response.json();
    },
    enabled: !!debouncedBounds,
    staleTime: 60000, // 1 minute
    gcTime: 300000, // 5 minutes (previously cacheTime)
    refetchOnWindowFocus: false,
    retry: 2,
    retryDelay: 1000,
  });
  
  return {
    landmarks: data ?? [],
    isLoading: isLoading || isFetching,
    error
  };
}
