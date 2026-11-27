
import { useState } from "react";
import { getCurrentLocation } from "../services/location/locationService";

const STORAGE_KEY = "iparty:selected-location";

const readSavedLocation = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return null;

    const location = JSON.parse(saved);

    if (
      typeof location.city !== "string" ||
      typeof location.state !== "string" ||
      !location.state
    ) {
      return null;
    }

    return location;
  } catch {
    return null;
  }
};

export function useLocation() {
  const [location, setLocation] = useState(readSavedLocation);
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [locationError, setLocationError] = useState("");

  const selectLocation = (newLocation) => {
    const normalizedLocation = {
      city: newLocation.city?.trim() || "",
      state: newLocation.state?.trim().toUpperCase() || "",
    };

    if (!normalizedLocation.state) {
      throw new Error("Selecione um estado válido.");
    }

    setLocation(normalizedLocation);
    setLocationError("");

    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(normalizedLocation)); } catch { /* A seleção continua disponível nesta sessão. */ }
  };

  const detectLocation = async () => {
    setLoadingLocation(true);
    setLocationError("");

    try {
      const detectedLocation = await getCurrentLocation();

      selectLocation(detectedLocation);

      return detectedLocation;
    } catch (error) {
      setLocationError(error.message);
      return null;
    } finally {
      setLoadingLocation(false);
    }
  };

  const clearLocation = () => {
    setLocation(null);
    setLocationError("");
    try { localStorage.removeItem(STORAGE_KEY); } catch { /* Armazenamento indisponível. */ }
  };

  return {
    location,
    loadingLocation,
    locationError,
    selectLocation,
    detectLocation,
    clearLocation,
  };
}
