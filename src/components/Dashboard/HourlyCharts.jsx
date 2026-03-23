import { useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area, Legend, BarChart, Bar, Brush
} from 'recharts';
import { Card } from '../ui/Card';
import { format, parseISO } from 'date-fns';

export default function HourlyCharts({ data }) {
  const [tempUnit, setTempUnit] = useState('C');
  
  if (!data?.weather?.hourly) return null;

  const w = data.weather.hourly;
  const aq = data.airQuality?.hourly || {};

  // Combine hourly data into an array of objects for Recharts
  const chartData = w.time.map((timeStr, i) => {
    let tempC = w.temperature_2m[i];
    let temp = tempUnit === 'F' ? (tempC * 9/5) + 32 : tempC;

    return {
      time: format(parseISO(timeStr), 'HH:mm'),
      temp,
      humidity: w.relative_humidity_2m[i],
      precipitation: w.precipitation[i],
      visibility: w.visibility[i] ? w.visibility[i] / 1000 : 0, // convert m to km
      wind: w.wind_speed_10m[i],
      pm10: aq.pm10?.[i] ?? null,
      pm25: aq.pm2_5?.[i] ?? null,
    };
  });

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900/90 backdrop-blur-md p-3 border border-white/10 shadow-xl rounded-xl">
          <p className="font-semibold text-slate-100">{label}</p>
          {payload.map((entry, idx) => (
            <p key={idx} style={{ color: entry.color }} className="text-sm font-medium">
              {entry.name}: {entry.value?.toFixed(1)}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const ChartWrapper = ({ title, children, action }) => (
    <Card className="flex flex-col h-96">
      <div className="flex justify-between items-center mb-6">
        <h3 className="font-semibold text-lg text-slate-100">{title}</h3>
        {action}
      </div>
      <div className="flex-1 min-h-0 w-full overflow-x-auto overflow-y-hidden">
        <div className="min-w-[700px] h-full">
           {children}
        </div>
      </div>
    </Card>
  );

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
      <ChartWrapper 
        title="Temperature"
        action={
          <button 
            onClick={() => setTempUnit(u => u === 'C' ? 'F' : 'C')}
            className="text-xs bg-white/10 hover:bg-white/20 text-slate-200 px-3 py-1.5 rounded-lg font-medium transition-all"
          >
            °{tempUnit}
          </button>
        }
      >
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
            <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
            <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
            <Tooltip content={<CustomTooltip />} />
            <Area type="monotone" name={`Temp (°${tempUnit})`} dataKey="temp" stroke="#ef4444" strokeWidth={3} fillOpacity={1} fill="url(#colorTemp)" />
            <Brush dataKey="time" height={20} fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.2)" tickFormatter={() => ''} />
          </AreaChart>
        </ResponsiveContainer>
      </ChartWrapper>

      <ChartWrapper title="Wind Speed (km/h)">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
             <defs>
              <linearGradient id="colorWind" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
            <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
            <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
            <Tooltip content={<CustomTooltip />} />
            <Area type="monotone" name="Wind" dataKey="wind" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorWind)" />
            <Brush dataKey="time" height={20} fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.2)" tickFormatter={() => ''} />
          </AreaChart>
        </ResponsiveContainer>
      </ChartWrapper>

      <ChartWrapper title="Precipitation (mm)">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
            <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
            <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
            <Tooltip content={<CustomTooltip />} cursor={{fill: '#f1f5f9'}} />
            <Bar dataKey="precipitation" name="Precip" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            <Brush dataKey="time" height={20} fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.2)" tickFormatter={() => ''} />
          </BarChart>
        </ResponsiveContainer>
      </ChartWrapper>

      <ChartWrapper title="Air Quality (PM10 & PM2.5 μg/m³)">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
            <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
            <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
            <Tooltip content={<CustomTooltip />} />
            <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{ fontSize: '12px', color: '#64748b' }}/>
            <Line type="monotone" name="PM10" dataKey="pm10" stroke="#f59e0b" strokeWidth={3} dot={false} />
            <Line type="monotone" name="PM2.5" dataKey="pm25" stroke="#ef4444" strokeWidth={3} dot={false} />
            <Brush dataKey="time" height={20} fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.2)" tickFormatter={() => ''} />
          </LineChart>
        </ResponsiveContainer>
      </ChartWrapper>
      
      <ChartWrapper title="Relative Humidity (%)">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
            <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
            <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} domain={[0, 100]} />
            <Tooltip content={<CustomTooltip />} />
            <Line type="monotone" name="Humidity" dataKey="humidity" stroke="#0ea5e9" strokeWidth={3} dot={false} />
            <Brush dataKey="time" height={20} fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.2)" tickFormatter={() => ''} />
          </LineChart>
        </ResponsiveContainer>
      </ChartWrapper>
      
      <ChartWrapper title="Visibility (km)">
        <ResponsiveContainer width="100%" height="100%">
           <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
             <defs>
              <linearGradient id="colorVis" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
            <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
            <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
            <Tooltip content={<CustomTooltip />} />
            <Area type="monotone" name="Visibility" dataKey="visibility" stroke="#8b5cf6" strokeWidth={3} fillOpacity={1} fill="url(#colorVis)" />
            <Brush dataKey="time" height={20} fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.2)" tickFormatter={() => ''} />
          </AreaChart>
        </ResponsiveContainer>
      </ChartWrapper>

    </div>
  );
}
