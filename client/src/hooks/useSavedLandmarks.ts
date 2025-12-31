import { useState, useEffect, useCallback } from "react";
import { Landmark } from "@/types";
import { toast } from "@/hooks/use-toast";

const STORAGE_KEY = "savedLandmarks";

export default function useSavedLandmarks() {
  const [savedLandmarks, setSavedLandmarks] = useState<Landmark[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setSavedLandmarks(JSON.parse(stored));
      } catch (e) {
        console.error("Failed to parse saved landmarks:", e);
        setSavedLandmarks([]);
      }
    }
  }, []);

  const saveLandmark = useCallback((landmark: Landmark) => {
    setSavedLandmarks(prev => {
      if (prev.some(l => l.pageid === landmark.pageid)) {
        return prev;
      }
      const updated = [...prev, landmark];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
    toast({
      title: "Landmark saved",
      description: `"${landmark.title}" has been added to your bookmarks.`,
    });
  }, []);

  const removeLandmark = useCallback((pageid: number, title?: string) => {
    setSavedLandmarks(prev => {
      const landmark = prev.find(l => l.pageid === pageid);
      const updated = prev.filter(l => l.pageid !== pageid);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      if (landmark) {
        toast({
          title: "Landmark removed",
          description: `"${landmark.title}" has been removed from your bookmarks.`,
        });
      }
      return updated;
    });
  }, []);

  const isLandmarkSaved = useCallback((pageid: number) => {
    return savedLandmarks.some(l => l.pageid === pageid);
  }, [savedLandmarks]);

  const toggleSaveLandmark = useCallback((landmark: Landmark) => {
    if (isLandmarkSaved(landmark.pageid)) {
      removeLandmark(landmark.pageid);
    } else {
      saveLandmark(landmark);
    }
  }, [isLandmarkSaved, removeLandmark, saveLandmark]);

  return {
    savedLandmarks,
    saveLandmark,
    removeLandmark,
    isLandmarkSaved,
    toggleSaveLandmark
  };
}
