import { useMemo } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  BarChart, Bar, Legend, AreaChart, Area, ScatterChart, Scatter, Brush
} from 'recharts';
import { Card } from '../ui/Card';
import { parseISO, format } from 'date-fns';

export default function HistoricalCharts({ data }) {
  if (!data?.weather?.daily) return null;

  const w = data.weather.daily;
  const aq = data.airQuality?.hourly || {};

  // Aggregate PM10, PM2.5 to daily means since archive provides hourly
  const aqDaily = useMemo(() => {
    if (!aq.time || aq.time.length === 0) return {};
    const grouped = {};
    aq.time.forEach((t, i) => {
      const d = t.split('T')[0];
      if (!grouped[d]) grouped[d] = { pm10: [], pm25: [] };
      if (aq.pm10[i] != null) grouped[d].pm10.push(aq.pm10[i]);
      if (aq.pm2_5[i] != null) grouped[d].pm25.push(aq.pm2_5[i]);
    });
    
    const result = {};
    for (const [date, vals] of Object.entries(grouped)) {
      const avg = (arr) => arr.length ? arr.reduce((a,b)=>a+b, 0) / arr.length : null;
      result[date] = {
        pm10: avg(vals.pm10),
        pm25: avg(vals.pm25)
      };
    }
    return result;
  }, [aq]);

  const chartData = useMemo(() => {
    return w.time.map((dateStr, i) => {
      // Sun times format strictly to IST (Asia/Kolkata)
      const sunriseRaw = w.sunrise[i];
      const sunsetRaw = w.sunset[i];
      let sunriseIST = 'N/A';
      let sunsetIST = 'N/A';
      
      const istOptions = { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false };
      
      if (sunriseRaw) {
         sunriseIST = new Intl.DateTimeFormat('en-US', istOptions).format(parseISO(sunriseRaw));
      }
      if (sunsetRaw) {
         sunsetIST = new Intl.DateTimeFormat('en-US', istOptions).format(parseISO(sunsetRaw));
      }

      const sunDurationParts = sunriseRaw && sunsetRaw 
         ? (new Date(sunsetRaw) - new Date(sunriseRaw)) / (1000 * 60 * 60)
         : 0;

      return {
        date: dateStr,
        displayDate: format(parseISO(dateStr), 'MMM d, yyyy'),
        tempMean: w.temperature_2m_mean[i],
        tempMax: w.temperature_2m_max[i],
        tempMin: w.temperature_2m_min[i],
        precip: w.precipitation_sum[i],
        windSpeed: w.wind_speed_10m_max[i],
        windDir: w.wind_direction_10m_dominant[i], // degrees
        sunriseIST,
        sunsetIST,
        sunDuration: sunDurationParts,
        pm10: aqDaily[dateStr]?.pm10 ?? null,
        pm25: aqDaily[dateStr]?.pm25 ?? null,
      };
    });
  }, [w, aqDaily]);

  const totalPrecip = chartData.reduce((acc, curr) => acc + (curr.precip || 0), 0);

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900/90 backdrop-blur-md p-3 border border-white/10 shadow-xl rounded-xl">
          <p className="font-bold text-slate-100 border-b pb-1 mb-2 border-white/10">{label}</p>
          {payload.map((entry, idx) => (
            <p key={idx} style={{ color: entry.color }} className="text-sm font-medium leading-tight my-1">
              {entry.name}: {typeof entry.value === 'number' ? entry.value.toFixed(1) : entry.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const ChartWrapper = ({ title, children, extra }) => (
    <Card className="flex flex-col h-96">
      <div className="flex justify-between items-center mb-6">
        <h3 className="font-semibold text-lg text-slate-100">{title}</h3>
        {extra && <div className="text-sm font-medium text-slate-300 bg-white/10 px-3 py-1 rounded-full">{extra}</div>}
      </div>
      <div className="flex-1 min-h-0 w-full overflow-x-auto overflow-y-hidden">
        <div className="min-w-[700px] h-full">
           {children}
        </div>
      </div>
    </Card>
  );

  return (
    <div className="space-y-6">
      
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <ChartWrapper title="Temperature Trends (°C)">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="displayDate" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} minTickGap={30} />
              <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
              <RechartsTooltip content={<CustomTooltip />} />
              <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{ fontSize: '12px' }}/>
              <Line type="monotone" name="Max Temp" dataKey="tempMax" stroke="#ef4444" strokeWidth={2} dot={false} />
              <Line type="monotone" name="Mean Temp" dataKey="tempMean" stroke="#f59e0b" strokeWidth={3} dot={false} />
              <Line type="monotone" name="Min Temp" dataKey="tempMin" stroke="#3b82f6" strokeWidth={2} dot={false} />
              <Brush dataKey="displayDate" height={20} fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.2)" tickFormatter={() => ''} />
            </LineChart>
          </ResponsiveContainer>
        </ChartWrapper>

        <ChartWrapper title="Precipitation (mm)" extra={`Total: ${totalPrecip.toFixed(1)} mm`}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0"/>
              <XAxis dataKey="displayDate" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} minTickGap={30} />
              <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
              <RechartsTooltip content={<CustomTooltip />} cursor={{fill: '#f1f5f9'}} />
              <Bar dataKey="precip" name="Daily Precip" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              <Brush dataKey="displayDate" height={20} fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.2)" tickFormatter={() => ''} />
            </BarChart>
          </ResponsiveContainer>
        </ChartWrapper>

        <ChartWrapper title="Air Quality PM10 & PM2.5 (Daily Avg μg/m³)">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
               <defs>
                 <linearGradient id="colorPm10" x1="0" y1="0" x2="0" y2="1">
                   <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3}/>
                   <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                 </linearGradient>
                 <linearGradient id="colorPm25" x1="0" y1="0" x2="0" y2="1">
                   <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                   <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                 </linearGradient>
               </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0"/>
              <XAxis dataKey="displayDate" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} minTickGap={30} />
              <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
              <RechartsTooltip content={<CustomTooltip />} />
              <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{ fontSize: '12px' }}/>
              <Area type="monotone" name="Avg PM10" dataKey="pm10" stroke="#f59e0b" fill="url(#colorPm10)" strokeWidth={2} />
              <Area type="monotone" name="Avg PM2.5" dataKey="pm25" stroke="#ef4444" fill="url(#colorPm25)" strokeWidth={2} />
              <Brush dataKey="displayDate" height={20} fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.2)" tickFormatter={() => ''} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartWrapper>

        <ChartWrapper title="Wind & Sun Cycle">
          <ResponsiveContainer width="100%" height="100%">
             <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0"/>
              <XAxis dataKey="displayDate" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} minTickGap={30} />
              <YAxis yAxisId="left" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
              <YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
              <RechartsTooltip content={(props) => {
                 const { active, payload, label } = props;
                 if (active && payload && payload.length) {
                    const dataEntry = chartData.find(d => d.displayDate === label);
                    return (
                       <div className="bg-slate-900/90 backdrop-blur-md p-3 border border-white/10 shadow-xl rounded-xl">
                         <p className="font-bold text-slate-100 border-b pb-1 mb-2 border-white/10">{label}</p>
                         <p className="text-sm font-medium text-emerald-400">Max Wind: {dataEntry.windSpeed} km/h (Dir: {dataEntry.windDir}°)</p>
                         <p className="text-sm font-medium text-amber-500 mt-2 border-t pt-1 border-white/10">Sunrise (IST): {dataEntry.sunriseIST}</p>
                         <p className="text-sm font-medium text-indigo-400">Sunset (IST): {dataEntry.sunsetIST}</p>
                         <p className="text-xs text-slate-400 mt-1">Day length: {dataEntry.sunDuration.toFixed(1)} hrs</p>
                       </div>
                    );
                 }
                 return null;
              }} />
              <Line yAxisId="left" type="monotone" name="Max Wind (km/h)" dataKey="windSpeed" stroke="#10b981" strokeWidth={3} dot={false} />
              <Brush dataKey="displayDate" height={20} fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.2)" tickFormatter={() => ''} />
            </LineChart>
          </ResponsiveContainer>
        </ChartWrapper>

      </div>
    </div>
  );
}
