import { useState, useEffect } from 'react';

export function useGeolocation() {
  const [location, setLocation] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser');
      setLoading(false);
      return;
    }

    const success = async (position) => {
      const lat = position.coords.latitude;
      const lon = position.coords.longitude;
      
      let name = null;
      try {
        const res = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`);
        const data = await res.json();
        name = data.city || data.locality || data.principalSubdivision;
        if (!name && data.countryName) name = data.countryName;
      } catch (err) {
        console.warn("Reverse geocode failed", err);
      }

      setLocation({
        lat,
        lon,
        name
      });
      setLoading(false);
      setError(null);
    };

    const handleError = (error) => {
      setError(error.message || 'Unable to retrieve your location');
      setLoading(false);
    };

    navigator.geolocation.getCurrentPosition(success, handleError, {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 0,
    });
  }, []);

  return { location, error, loading };
}
