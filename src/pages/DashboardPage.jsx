import { useState } from 'react';
import { useGeolocation } from '../hooks/useGeolocation';
import { useWeatherData } from '../hooks/useWeather';
import CurrentWeatherCard from '../components/Dashboard/CurrentWeatherCard';
import HourlyCharts from '../components/Dashboard/HourlyCharts';
import { MapPin, Calendar as CalendarIcon, Loader2, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';

export default function DashboardPage() {
  const { location, error: geoError, loading: geoLoading } = useGeolocation();
  const [selectedDateStr, setSelectedDateStr] = useState(format(new Date(), 'yyyy-MM-dd'));

  // Convert selected string back to Date object for the hook
  const selectedDate = new Date(selectedDateStr);

  const { data, loading: weatherLoading, error: weatherError } = useWeatherData(
    location?.lat,
    location?.lon,
    selectedDate
  );

  if (geoLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="w-12 h-12 text-blue-500 animate-spin mb-4" />
        <h2 className="text-xl font-medium text-slate-700">Locating you...</h2>
        <p className="text-slate-500 text-sm mt-2">We need your location to show local weather.</p>
      </div>
    );
  }

  if (geoError) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-2xl flex items-start gap-4">
        <AlertCircle className="w-6 h-6 shrink-0 mt-1" />
        <div>
          <h3 className="font-semibold text-lg">Location Error</h3>
          <p className="mt-1">{geoError}</p>
          <p className="text-sm mt-2 opacity-80">Please enable location services and refresh the page.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white/5 backdrop-blur-md p-6 rounded-3xl border border-white/10 shadow-lg">
        <div>
          <h1 className="text-3xl font-bold text-white">
            Current Weather
          </h1>
          <div className="flex items-center gap-2 mt-2 text-slate-400 font-medium">
            <MapPin className="w-4 h-4 text-blue-500" />
            <span>
              {location.name ? location.name : `${location.lat.toFixed(4)}, ${location.lon.toFixed(4)}`}
            </span>
          </div>
        </div>
        
        <div className="flex items-center gap-3 bg-white/10 border border-white/10 px-4 py-2.5 rounded-2xl shadow-sm hover:bg-white/20 transition-all">
          <CalendarIcon className="w-5 h-5 text-blue-400" />
          <input 
            type="date" 
            value={selectedDateStr}
            onChange={(e) => setSelectedDateStr(e.target.value)}
            className="bg-transparent border-none outline-none text-white font-medium focus:ring-0 cursor-pointer color-scheme-dark"
            style={{ colorScheme: 'dark' }}
          />
        </div>
      </header>

      {weatherLoading && (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="w-10 h-10 text-blue-400 animate-spin" />
          <p className="mt-4 text-slate-400 font-medium">Fetching meteorological data...</p>
        </div>
      )}

      {weatherError && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl">
          Error fetching weather: {weatherError}
        </div>
      )}

      {!weatherLoading && !weatherError && data && (
        <div className="space-y-8">
          <CurrentWeatherCard data={data} dateStr={selectedDateStr} />
          <HourlyCharts data={data} />
        </div>
      )}
    </div>
  );
}
