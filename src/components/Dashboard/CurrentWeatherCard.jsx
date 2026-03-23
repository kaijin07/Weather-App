import { useState } from 'react';
import { Card } from '../ui/Card';
import { Thermometer, ThermometerSun, Droplets, Sun, Wind, CloudRain, Activity, Factory } from 'lucide-react';

export default function CurrentWeatherCard({ data, dateStr }) {
  const [unit, setUnit] = useState('C');
  if (!data?.weather || !data?.airQuality) return null;

  const w = data.weather;
  const aq = data.airQuality;
  
  // We need to find the correct index in daily array for our selected date.
  // The API returns daily arrays. Since we queried for start=end=dateStr, 
  // the daily array should have length 1 and index 0 is our day.
  const dIndex = 0; 

  const currentTemp = w.current?.temperature_2m;
  const minTemp = w.daily?.temperature_2m_min?.[dIndex];
  const maxTemp = w.daily?.temperature_2m_max?.[dIndex];
  
  const precip = w.current?.precipitation;
  const humidity = w.current?.relative_humidity_2m;
  const uvIndex = w.daily?.uv_index_max?.[dIndex];
  
  const sunrise = w.daily?.sunrise?.[dIndex] ? new Date(w.daily.sunrise[dIndex]).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : 'N/A';
  const sunset = w.daily?.sunset?.[dIndex] ? new Date(w.daily.sunset[dIndex]).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : 'N/A';
  
  const maxWind = w.daily?.wind_speed_10m_max?.[dIndex];
  const precipProb = w.daily?.precipitation_probability_max?.[dIndex] ?? w.current?.precipitation; // current precip if prob not avail

  const aqi = aq.current?.european_aqi;
  const pm10 = aq.current?.pm10;
  const pm25 = aq.current?.pm2_5;
  const co = aq.current?.carbon_monoxide;
  const no2 = aq.current?.nitrogen_dioxide;
  const so2 = aq.current?.sulphur_dioxide;

  const formatTemp = (val) => {
    if (val == null) return 'N/A';
    if (unit === 'F') return `${((val * 9/5) + 32).toFixed(1)}°F`;
    return `${val.toFixed(1)}°C`;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Overview & Temp */}
      <Card className="col-span-1 lg:col-span-2 bg-linear-to-br from-blue-600/80 to-blue-800/80 backdrop-blur-3xl text-white border-white/20 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <Sun className="w-64 h-64" />
        </div>
        <div className="relative z-10 flex justify-between items-start">
          <div>
            <h2 className="text-xl font-medium text-blue-100">At a glance</h2>
            <div className="flex items-end gap-4 mt-4">
              <span className="text-7xl font-bold tracking-tight">{formatTemp(currentTemp)}</span>
              <div className="flex flex-col pb-2 text-blue-200 font-medium text-lg">
                <span>H: {formatTemp(maxTemp)}</span>
                <span>L: {formatTemp(minTemp)}</span>
              </div>
            </div>
          </div>
          <button 
            onClick={() => setUnit(u => u === 'C' ? 'F' : 'C')}
            className="bg-white/20 hover:bg-white/30 transition-colors px-4 py-2 rounded-xl text-sm font-semibold backdrop-blur-md"
          >
            Switch to °{unit === 'C' ? 'F' : 'C'}
          </button>
        </div>
      </Card>

      {/* Grid of details */}
      <Card className="space-y-6">
        <div className="flex items-center gap-2 border-b border-white/10 pb-4">
          <ThermometerSun className="w-5 h-5 text-amber-500" />
          <h3 className="font-semibold text-lg text-slate-100">Atmospheric & Sun Cycle</h3>
        </div>
        <div className="grid grid-cols-2 gap-6 text-slate-100">
          <div className="space-y-1">
            <span className="text-slate-400 text-sm font-medium">Precipitation</span>
            <div className="text-2xl font-semibold flex items-center gap-2">
              {precip} <span className="text-sm font-normal text-slate-500">mm</span>
            </div>
          </div>
          <div className="space-y-1">
            <span className="text-slate-400 text-sm font-medium">Humidity</span>
            <div className="text-2xl font-semibold flex items-center gap-2">
              {humidity} <span className="text-sm font-normal text-slate-500">%</span>
            </div>
          </div>
          <div className="space-y-1">
            <span className="text-slate-400 text-sm font-medium">UV Index</span>
            <div className="text-2xl font-semibold flex items-center gap-2">
              {uvIndex?.toFixed(1) || 'N/A'} <span className="text-sm font-normal text-slate-500">Max</span>
            </div>
          </div>
          <div className="space-y-1">
            <span className="text-slate-400 text-sm font-medium">Wind Max</span>
            <div className="text-2xl font-semibold flex items-center gap-2">
              {maxWind} <span className="text-sm font-normal text-slate-500">km/h</span>
            </div>
          </div>
          <div className="space-y-1">
            <span className="text-slate-400 text-sm font-medium">Precipitation Prob.</span>
            <div className="text-2xl font-semibold flex items-center gap-2">
              {precipProb} <span className="text-sm font-normal text-slate-500">% Max</span>
            </div>
          </div>
        </div>
        <div className="bg-white/5 border border-white/5 rounded-2xl p-4 flex justify-between items-center mt-4">
           <div className="flex flex-col">
              <span className="text-sm text-amber-600 font-medium">Sunrise</span>
              <span className="text-lg font-semibold">{sunrise}</span>
           </div>
           <Sun className="w-8 h-8 text-amber-400" />
           <div className="flex flex-col text-right">
              <span className="text-sm text-indigo-400 font-medium">Sunset</span>
              <span className="text-lg font-semibold text-slate-100">{sunset}</span>
           </div>
        </div>
      </Card>

      <Card className="space-y-6">
        <div className="flex items-center gap-2 border-b border-white/10 pb-4">
          <Factory className="w-5 h-5 text-slate-400" />
          <h3 className="font-semibold text-lg text-slate-100">Air Quality Metrics</h3>
        </div>
        <div className="grid grid-cols-2 gap-6 text-slate-100">
          <div className="space-y-1">
            <span className="text-slate-400 text-sm font-medium">AQI (EU)</span>
            <div className={`text-3xl font-bold ${aqi > 60 ? 'text-red-400' : 'text-emerald-400'}`}>
              {aqi ?? 'N/A'}
            </div>
          </div>
          <div className="space-y-1">
            <span className="text-slate-400 text-sm font-medium">PM10 / PM2.5</span>
            <div className="text-xl font-semibold flex items-center gap-2">
              {pm10 ?? '-'} <span className="text-slate-600">/</span> {pm25 ?? '-'} <span className="text-sm font-normal text-slate-500">μg/m³</span>
            </div>
          </div>
          <div className="space-y-1">
            <span className="text-slate-400 text-sm font-medium">Carbon Monoxide (CO)</span>
            <div className="text-xl font-semibold flex items-center gap-2">
              {co ?? 'N/A'} <span className="text-sm font-normal text-slate-500">μg/m³</span>
            </div>
          </div>
          <div className="space-y-1">
            <span className="text-slate-400 text-sm font-medium">NO2 / SO2</span>
            <div className="text-xl font-semibold flex items-center gap-2">
              {no2 ?? '-'} <span className="text-slate-600">/</span> {so2 ?? '-'} <span className="text-sm font-normal text-slate-500">μg/m³</span>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
