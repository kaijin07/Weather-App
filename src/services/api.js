import axios from 'axios';
import { format } from 'date-fns';

const API_BASE = 'https://api.open-meteo.com/v1/forecast';
const AIR_QUALITY_BASE = 'https://air-quality-api.open-meteo.com/v1/air-quality';
const HISTORICAL_BASE = 'https://archive-api.open-meteo.com/v1/archive';

const cache = new Map();

export const fetchWeatherAndAirQuality = async (lat, lon, dateObj = new Date()) => {
  const dateStr = format(dateObj, 'yyyy-MM-dd');
  const cacheKey = `weather_${lat}_${lon}_${dateStr}`;
  if (cache.has(cacheKey)) return cache.get(cacheKey);

  // We fetch both current and hourly for today via the single API call, setting timezone=auto
  // and daily variables as well.
  const weatherParams = {
    latitude: lat,
    longitude: lon,
    startDate: dateStr,
    endDate: dateStr,
    start_date: dateStr, // open-meteo uses start_date and end_date
    end_date: dateStr,
    current: 'temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m',
    hourly: 'temperature_2m,relative_humidity_2m,precipitation,visibility,wind_speed_10m',
    daily: 'temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max,wind_speed_10m_max',
    timezone: 'auto'
  };

  const aqParams = {
    latitude: lat,
    longitude: lon,
    start_date: dateStr,
    end_date: dateStr,
    current: 'european_aqi,pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide',
    hourly: 'pm10,pm2_5',
    timezone: 'auto'
  };

  try {
    const [weatherRes, aqRes] = await Promise.all([
      axios.get(API_BASE, { params: weatherParams }),
      axios.get(AIR_QUALITY_BASE, { params: aqParams })
    ]);

    const result = {
      weather: weatherRes.data,
      airQuality: aqRes.data
    };
    cache.set(cacheKey, result);
    return result;
  } catch (error) {
    console.error("Error fetching weather data", error);
    throw error;
  }
};

export const fetchHistoricalData = async (lat, lon, startDateStr, endDateStr) => {
  const cacheKey = `hist_${lat}_${lon}_${startDateStr}_${endDateStr}`;
  if (cache.has(cacheKey)) return cache.get(cacheKey);

  const params = {
    latitude: lat,
    longitude: lon,
    start_date: startDateStr,
    end_date: endDateStr,
    daily: 'temperature_2m_max,temperature_2m_min,temperature_2m_mean,sunrise,sunset,precipitation_sum,wind_speed_10m_max,wind_direction_10m_dominant',
    timezone: 'auto'
  };

  const aqParams = {
    latitude: lat,
    longitude: lon,
    start_date: startDateStr,
    end_date: endDateStr,
    hourly: 'pm10,pm2_5', // Usually archive doesn't have daily PM10, PM2.5 directly but we can fetch hourly and aggregate, or see if daily is offered.
    // Open-Meteo Air Quality archive does not have daily agg. We fetch hourly and aggregate on frontend.
    timezone: 'auto'
  };

  try {
    const [histWeatherRes, histAqRes] = await Promise.all([
      axios.get(HISTORICAL_BASE, { params }),
      axios.get(AIR_QUALITY_BASE, { params: aqParams }).catch(e => {
        // Air quality archive might have different URL or lack old data
        console.warn("Could not fetch historical air quality", e);
        return { data: { hourly: {} } }; 
      })
    ]);

    const result = {
      weather: histWeatherRes.data,
      airQuality: histAqRes.data
    };
    cache.set(cacheKey, result);
    return result;
  } catch (error) {
    console.error("Error fetching historical data", error);
    throw error;
  }
};
