import { useState, useMemo } from 'react';
import { useHistoricalWeather } from '../hooks/useWeather';
import { useGeolocation } from '../hooks/useGeolocation';
import HistoricalCharts from '../components/Historical/HistoricalCharts';
import { MapPin, CalendarRange, Loader2, AlertCircle } from 'lucide-react';
import { format, subDays, differenceInDays } from 'date-fns';

export default function HistoricalPage() {
  const { location, error: geoError, loading: geoLoading } = useGeolocation();
  
  // Default to last 7 days
  const [startDateStr, setStartDateStr] = useState(format(subDays(new Date(), 7), 'yyyy-MM-dd'));
  const [endDateStr, setEndDateStr] = useState(format(subDays(new Date(), 1), 'yyyy-MM-dd'));
  const [errorMsg, setErrorMsg] = useState('');

  const handleStartDateChange = (e) => {
    const newStart = e.target.value;
    validateRange(newStart, endDateStr);
    setStartDateStr(newStart);
  };

  const handleEndDateChange = (e) => {
    const newEnd = e.target.value;
    validateRange(startDateStr, newEnd);
    setEndDateStr(newEnd);
  };

  const validateRange = (start, end) => {
    setErrorMsg('');
    const d1 = new Date(start);
    const d2 = new Date(end);
    if (d1 > d2) {
      setErrorMsg('Start date must be before end date.');
      return false;
    }
    const days = differenceInDays(d2, d1);
    if (days > 730) {
      setErrorMsg('Date range cannot exceed 2 years.');
      return false;
    }
    return true;
  };

  const isValid = useMemo(() => {
    try {
      const d1 = new Date(startDateStr);
      const d2 = new Date(endDateStr);
      return d1 <= d2 && differenceInDays(d2, d1) <= 730;
    } catch { return false; }
  }, [startDateStr, endDateStr]);

  // Only fetch if valid
  const { data, loading: histLoading, error: histError } = useHistoricalWeather(
    isValid ? location?.lat : null,
    isValid ? location?.lon : null,
    startDateStr,
    endDateStr
  );

  if (geoLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="w-12 h-12 text-blue-500 animate-spin mb-4" />
        <h2 className="text-xl font-medium text-slate-700">Locating you...</h2>
      </div>
    );
  }

  if (geoError) return <div className="text-red-500">{geoError}</div>;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 bg-white/5 backdrop-blur-md p-6 rounded-3xl border border-white/10 shadow-lg">
        <div>
          <h1 className="text-3xl font-bold text-white">
            Historical Trends
          </h1>
          <div className="flex items-center gap-2 mt-2 text-slate-400 font-medium">
            <MapPin className="w-4 h-4 text-blue-400" />
            <span>
              {location.name ? location.name : `${location.lat.toFixed(4)}, ${location.lon.toFixed(4)}`}
            </span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3 bg-white/5 border border-white/10 p-3 rounded-2xl shadow-sm">
          <CalendarRange className="w-5 h-5 text-blue-400 mx-2 hidden sm:block" />
          <div className="flex items-center gap-2">
            <span className="text-sm text-slate-400 font-medium">From</span>
            <input 
              type="date" 
              value={startDateStr}
              onChange={handleStartDateChange}
              max={format(new Date(), 'yyyy-MM-dd')}
              className="bg-white/10 border border-white/10 rounded-lg px-3 py-1.5 text-white outline-none focus:ring-2 focus:ring-blue-500 color-scheme-dark"
              style={{ colorScheme: 'dark' }}
            />
          </div>
          <span className="text-slate-500 hidden sm:block">-</span>
          <div className="flex items-center gap-2">
            <span className="text-sm text-slate-400 font-medium">To</span>
            <input 
              type="date" 
              value={endDateStr}
              onChange={handleEndDateChange}
              max={format(new Date(), 'yyyy-MM-dd')}
              className="bg-white/10 border border-white/10 rounded-lg px-3 py-1.5 text-white outline-none focus:ring-2 focus:ring-blue-500 color-scheme-dark"
              style={{ colorScheme: 'dark' }}
            />
          </div>
        </div>
      </header>

      {errorMsg && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl flex items-center gap-3">
           <AlertCircle className="w-5 h-5" />
           {errorMsg}
        </div>
      )}

      {histError && (
         <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl flex items-center gap-3">
           <AlertCircle className="w-5 h-5" />
           Error fetching historical data. It may not be available for the selected dates.
         </div>
      )}

      {histLoading && (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
          <p className="mt-4 text-slate-500 font-medium">Analyzing historical archives...</p>
        </div>
      )}

      {!histLoading && !histError && data && isValid && (
        <HistoricalCharts data={data} startDate={startDateStr} endDate={endDateStr} />
      )}
    </div>
  );
}
