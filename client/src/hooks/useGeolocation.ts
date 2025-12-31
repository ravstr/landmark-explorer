import { useState } from "react";
import { GeolocationPosition } from "@/types";

export default function useGeolocation() {
  const [position, setPosition] = useState<GeolocationPosition | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const getCurrentPosition = (): Promise<GeolocationPosition> => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        const errorMsg = "Geolocation is not supported by your browser";
        setError(errorMsg);
        reject(new Error(errorMsg));
        return;
      }

      setIsLoading(true);
      setError(null);

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const customPosition: GeolocationPosition = {
            coords: {
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
              accuracy: position.coords.accuracy,
              altitude: position.coords.altitude,
              altitudeAccuracy: position.coords.altitudeAccuracy,
              heading: position.coords.heading,
              speed: position.coords.speed,
            },
            timestamp: position.timestamp,
          };
          
          setPosition(customPosition);
          setIsLoading(false);
          resolve(customPosition);
        },
        (error) => {
          let errorMsg;
          switch (error.code) {
            case error.PERMISSION_DENIED:
              errorMsg = "User denied the request for geolocation";
              break;
            case error.POSITION_UNAVAILABLE:
              errorMsg = "Location information is unavailable";
              break;
            case error.TIMEOUT:
              errorMsg = "The request to get user location timed out";
              break;
            default:
              errorMsg = "An unknown error occurred";
              break;
          }
          
          setError(errorMsg);
          setIsLoading(false);
          reject(new Error(errorMsg));
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        }
      );
    });
  };

  return {
    position,
    error,
    isLoading,
    getCurrentPosition,
  };
}
