import { useState, useEffect } from 'react';
import { fetchWeatherAndAirQuality, fetchHistoricalData } from '../services/api';

export function useWeatherData(lat, lon, dateStr) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!lat || !lon) return;

    let mounted = true;
    setLoading(true);
    setError(null);

    const dateObj = dateStr ? new Date(dateStr) : new Date();

    fetchWeatherAndAirQuality(lat, lon, dateObj)
      .then((res) => {
        if (mounted) {
          setData(res);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (mounted) {
          setError(err.message || 'Error fetching weather data');
          setLoading(false);
        }
      });

    return () => {
      mounted = false;
    };
  }, [lat, lon, dateStr]);

  return { data, loading, error };
}

export function useHistoricalWeather(lat, lon, startDateStr, endDateStr) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!lat || !lon || !startDateStr || !endDateStr) return;

    let mounted = true;
    setLoading(true);
    setError(null);

    fetchHistoricalData(lat, lon, startDateStr, endDateStr)
      .then((res) => {
        if (mounted) {
          setData(res);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (mounted) {
          setError(err.message || 'Error fetching historical data');
          setLoading(false);
        }
      });

    return () => {
      mounted = false;
    };
  }, [lat, lon, startDateStr, endDateStr]);

  return { data, loading, error };
}
