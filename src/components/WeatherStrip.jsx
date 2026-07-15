import React, { useEffect, useState } from 'react';
import { Wind, Droplets, Eye, Thermometer } from 'lucide-react';

const WEATHER_API_KEY = import.meta.env.VITE_WEATHER_API_KEY;

// OpenWeatherMap doesn't know region names — map them to actual city names
const CITY_NAME_MAP = {
  'ladakh': 'Leh',
  'leh ladakh': 'Leh',
  'jammu & kashmir': 'Jammu',
  'j&k': 'Srinagar',
  'uttarakhand': 'Dehradun',
  'himachal pradesh': 'Shimla',
  'himachal': 'Shimla',
  'sikkim': 'Gangtok',
  'kerala': 'Kochi',
  'goa': 'Panaji',
  'del': 'Delhi',
};

const resolveWeatherCity = (name) => {
  if (!name) return name;
  const lower = name.toLowerCase().trim();
  return CITY_NAME_MAP[lower] || name;
};

const weatherIcons = {
  '01d': '☀️', '01n': '🌙',
  '02d': '⛅', '02n': '⛅',
  '03d': '☁️', '03n': '☁️',
  '04d': '☁️', '04n': '☁️',
  '09d': '🌧️', '09n': '🌧️',
  '10d': '🌦️', '10n': '🌦️',
  '11d': '⛈️', '11n': '⛈️',
  '13d': '❄️', '13n': '❄️',
  '50d': '🌫️', '50n': '🌫️',
};

const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const WeatherStrip = ({ cityName }) => {
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!cityName || !WEATHER_API_KEY) return;

    const resolvedCity = resolveWeatherCity(cityName);

    const fetchWeather = async () => {
      setLoading(true);
      setError(null);
      try {
        // Current weather
        const currentRes = await fetch(
          `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(resolvedCity)},IN&appid=${WEATHER_API_KEY}&units=metric`
        );
        if (!currentRes.ok) {
          // Try without country code
          const retryRes = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(resolvedCity)}&appid=${WEATHER_API_KEY}&units=metric`
          );
          if (!retryRes.ok) throw new Error(`City not found: ${resolvedCity}`);
          const d = await retryRes.json();
          setWeather(d);
        } else {
          const currentData = await currentRes.json();
          setWeather(currentData);
        }

        // 5-day forecast (every 3 hours → group by day)
        const forecastRes = await fetch(
          `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(resolvedCity)}&appid=${WEATHER_API_KEY}&units=metric&cnt=40`
        );
        const forecastData = await forecastRes.json();

        // Group by day, pick one reading per day (noon preferred)
        const grouped = {};
        forecastData.list?.forEach(item => {
          const date = new Date(item.dt * 1000);
          const dayKey = date.toDateString();
          const hour = date.getHours();
          if (!grouped[dayKey] || Math.abs(hour - 12) < Math.abs(new Date(grouped[dayKey].dt * 1000).getHours() - 12)) {
            grouped[dayKey] = item;
          }
        });

        const dailyForecast = Object.values(grouped).slice(0, 5);
        setForecast(dailyForecast);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchWeather();
  }, [cityName]);

  if (!WEATHER_API_KEY) return null;

  if (error) {
    return (
      <div className="bg-gradient-to-r from-slate-700 via-slate-800 to-slate-900 rounded-3xl p-5 flex items-center gap-4">
        <span className="text-3xl">🌡️</span>
        <div>
          <div className="text-white/60 text-xs font-bold uppercase tracking-widest">Weather</div>
          <div className="text-white/80 text-sm font-bold">Weather data unavailable for {cityName}</div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 rounded-3xl p-5 flex items-center gap-4 animate-pulse">
        <div className="w-8 h-8 bg-white/20 rounded-full" />
        <div className="h-4 w-40 bg-white/20 rounded-full" />
        <div className="ml-auto flex gap-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="w-16 h-16 bg-white/10 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  if (!weather) return null;

  const currentIcon = weatherIcons[weather.weather?.[0]?.icon] || '🌤️';
  const currentTemp = Math.round(weather.main?.temp);
  const feelsLike = Math.round(weather.main?.feels_like);
  const humidity = weather.main?.humidity;
  const windSpeed = Math.round(weather.wind?.speed * 3.6); // m/s → km/h
  const visibility = weather.visibility ? Math.round(weather.visibility / 1000) : null;
  const description = weather.weather?.[0]?.description;

  return (
    <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 rounded-3xl p-5 shadow-xl shadow-indigo-200 overflow-hidden relative">
      {/* Decorative circles */}
      <div className="absolute -top-8 -right-8 w-40 h-40 bg-white/5 rounded-full pointer-events-none" />
      <div className="absolute -bottom-6 -left-4 w-28 h-28 bg-white/5 rounded-full pointer-events-none" />

      <div className="relative flex flex-col sm:flex-row items-start sm:items-center gap-5 overflow-x-auto scrollbar-hide">

        {/* Current weather block */}
        <div className="flex items-center gap-4 shrink-0 border-r border-white/20 pr-5">
          <div className="text-5xl leading-none">{currentIcon}</div>
          <div>
            <div className="text-white/60 text-xs font-bold uppercase tracking-widest mb-0.5">
              {cityName} · Now
            </div>
            <div className="text-white font-black text-3xl leading-none">{currentTemp}°C</div>
            <div className="text-white/70 text-xs font-semibold capitalize mt-0.5">{description}</div>
          </div>
        </div>

        {/* Current stats */}
        <div className="flex gap-4 shrink-0 border-r border-white/20 pr-5">
          <div className="flex flex-col items-center gap-1">
            <Thermometer className="w-3.5 h-3.5 text-orange-300" />
            <span className="text-white font-black text-sm">{feelsLike}°</span>
            <span className="text-white/50 text-[10px] font-bold uppercase">Feels</span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <Droplets className="w-3.5 h-3.5 text-cyan-300" />
            <span className="text-white font-black text-sm">{humidity}%</span>
            <span className="text-white/50 text-[10px] font-bold uppercase">Humid</span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <Wind className="w-3.5 h-3.5 text-emerald-300" />
            <span className="text-white font-black text-sm">{windSpeed}</span>
            <span className="text-white/50 text-[10px] font-bold uppercase">km/h</span>
          </div>
          {visibility && (
            <div className="flex flex-col items-center gap-1">
              <Eye className="w-3.5 h-3.5 text-yellow-300" />
              <span className="text-white font-black text-sm">{visibility}km</span>
              <span className="text-white/50 text-[10px] font-bold uppercase">Visib</span>
            </div>
          )}
        </div>

        {/* 5-day forecast cards */}
        <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-0.5">
          {forecast.map((item, idx) => {
            const date = new Date(item.dt * 1000);
            const dayName = idx === 0 ? 'Today' : dayNames[date.getDay()];
            const icon = weatherIcons[item.weather?.[0]?.icon] || '🌤️';
            const high = Math.round(item.main?.temp_max);
            const low = Math.round(item.main?.temp_min);
            return (
              <div
                key={idx}
                className="flex flex-col items-center gap-1 bg-white/10 backdrop-blur-sm border border-white/15 rounded-2xl px-3 py-3 min-w-[60px] hover:bg-white/20 transition-colors cursor-default"
              >
                <span className="text-white/60 text-[10px] font-black uppercase tracking-wide">{dayName}</span>
                <span className="text-2xl leading-none">{icon}</span>
                <span className="text-white font-black text-sm">{high}°</span>
                <span className="text-white/50 text-xs font-semibold">{low}°</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default WeatherStrip;
