import { useState, useEffect, useCallback } from 'react';
import { fetchCitiesList, fetchCurrentWeather, fetchForecast } from './api';
import {
  getWeatherEmoji, formatTime, getDayName, getSunProgress,
  getWindDirection, getHumidityLabel, getTemperatureColor
} from './utils';
import './index.css';

const QUICK_CITIES = [
  { name: 'Mumbai', state: 'Maharashtra' },
  { name: 'Delhi', state: 'Delhi' },
  { name: 'Bangalore', state: 'Karnataka' },
  { name: 'Chennai', state: 'Tamil Nadu' },
  { name: 'Kolkata', state: 'West Bengal' },
];

function LiveClock() {
  const [time, setTime] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="header-time">
      <div className="time-value">
        {time.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
      </div>
      <div>{time.toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
    </div>
  );
}

function SearchPanel({ cities, states, onSearch, loading }) {
  const [selectedState, setSelectedState] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [customCity, setCustomCity] = useState('');

  const filteredCities = selectedState
    ? cities.filter(c => c.state === selectedState)
    : cities;

  const handleSubmit = (e) => {
    e.preventDefault();
    const cityName = customCity.trim() || selectedCity;
    if (!cityName) return;
    onSearch(cityName, selectedState);
  };

  const handleQuickCity = (city) => {
    setSelectedState(city.state);
    setSelectedCity(city.name);
    setCustomCity('');
    onSearch(city.name, city.state);
  };

  return (
    <div className="search-panel">
      <h2>🔍 Search Location</h2>
      <form onSubmit={handleSubmit}>
        <div className="filter-grid">
          <div className="form-group">
            <label className="form-label" htmlFor="state-select">State / UT</label>
            <select
              id="state-select"
              className="form-select"
              value={selectedState}
              onChange={e => { setSelectedState(e.target.value); setSelectedCity(''); }}
            >
              <option value="">All States</option>
              {states.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="city-select">City</label>
            <select
              id="city-select"
              className="form-select"
              value={selectedCity}
              onChange={e => { setSelectedCity(e.target.value); setCustomCity(''); }}
            >
              <option value="">Select City</option>
              {filteredCities.map(c => (
                <option key={`${c.name}-${c.state}`} value={c.name}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="custom-city">Or Type City</label>
            <input
              id="custom-city"
              type="text"
              className="form-input"
              placeholder="e.g. Pondicherry"
              value={customCity}
              onChange={e => { setCustomCity(e.target.value); setSelectedCity(''); }}
            />
          </div>

          <button
            id="search-weather-btn"
            type="submit"
            className="search-btn"
            disabled={loading || (!selectedCity && !customCity.trim())}
          >
            {loading ? (
              <>
                <span style={{ display: 'inline-block', width: 14, height: 14, border: '2px solid rgba(255,255,255,0.4)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }}></span>
                <span>Loading…</span>
              </>
            ) : (
              <>🔍 Get Weather</>
            )}
          </button>
        </div>
      </form>

      <div className="quick-cities">
        <span className="quick-label">Quick:</span>
        {QUICK_CITIES.map(c => (
          <button
            key={c.name}
            className="city-tag"
            id={`quick-${c.name.toLowerCase()}`}
            onClick={() => handleQuickCity(c)}
          >
            {c.name}
          </button>
        ))}
      </div>
    </div>
  );
}

function CurrentWeatherCard({ data }) {
  const { name, sys, main, weather, wind, visibility, clouds, timezone } = data;
  const w = weather[0];
  const emoji = getWeatherEmoji(w.icon, w.description);
  const tempColor = getTemperatureColor(main.temp);
  const sunProgress = getSunProgress(sys.sunrise, sys.sunset);
  const offsetSec = timezone;

  return (
    <div className="current-weather-card">
      <div className="city-header">
        <div>
          <div className="city-name">{name}</div>
          <div className="city-region">📍 {sys.country} · {sys.country === 'IN' ? 'India' : ''}</div>
        </div>
        <span className="weather-badge">Updated just now</span>
      </div>

      <div className="temp-display">
        <span className="weather-emoji">{emoji}</span>
        <div>
          <div style={{ display: 'flex', alignItems: 'flex-start' }}>
            <span className="temp-value" style={{ color: tempColor, WebkitTextFillColor: 'unset', background: 'none' }}>
              {Math.round(main.temp)}
            </span>
            <span className="temp-unit">°C</span>
          </div>
          <div className="weather-description">{w.description}</div>
          <div className="feels-like">Feels like {Math.round(main.feels_like)}°C</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px', marginTop: '8px' }}>
        <InfoChip icon="💧" label="Humidity" value={`${main.humidity}%`} />
        <InfoChip icon="💨" label="Wind" value={`${Math.round(wind.speed * 3.6)} km/h`} subtitle={getWindDirection(wind.deg)} />
        <InfoChip icon="☁️" label="Cloud" value={`${clouds.all}%`} />
        <InfoChip icon="🌡️" label="High / Low" value={`${Math.round(main.temp_max)}° / ${Math.round(main.temp_min)}°`} />
        <InfoChip icon="📊" label="Pressure" value={`${main.pressure} hPa`} />
        <InfoChip icon="👁️" label="Visibility" value={`${(visibility / 1000).toFixed(1)} km`} />
      </div>

      <SunBar
        sunrise={data.sys.sunrise}
        sunset={data.sys.sunset}
        timezone={timezone}
        progress={sunProgress}
      />
    </div>
  );
}

function InfoChip({ icon, label, value, subtitle }) {
  return (
    <div style={{
      background: 'rgba(255,255,255,0.05)',
      borderRadius: '10px',
      padding: '10px 12px',
      border: '1px solid rgba(255,255,255,0.07)'
    }}>
      <div style={{ fontSize: 16, marginBottom: 4 }}>{icon}</div>
      <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: 2 }}>{label}</div>
      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{value}</div>
      {subtitle && <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{subtitle}</div>}
    </div>
  );
}

function SunBar({ sunrise, sunset, timezone, progress }) {
  const sunriseStr = formatTime(sunrise, timezone);
  const sunsetStr = formatTime(sunset, timezone);

  return (
    <div style={{ marginTop: 18 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
        <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>🌅 {sunriseStr}</span>
        <div style={{ flex: 1, height: 4, background: 'rgba(255,255,255,0.06)', borderRadius: 9999, overflow: 'hidden' }}>
          <div style={{
            height: '100%',
            width: `${progress}%`,
            background: 'linear-gradient(90deg, #f97316, #fbbf24)',
            borderRadius: 9999,
            transition: 'width 1s ease'
          }}></div>
        </div>
        <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>🌇 {sunsetStr}</span>
      </div>
      <div style={{ fontSize: 11, color: 'var(--text-muted)', textAlign: 'center' }}>
        {progress < 100 ? `☀️ ${progress}% through the day` : '🌙 Sun has set'}
      </div>
    </div>
  );
}

function ForecastSection({ data }) {
  if (!data || !data.daily) return null;

  return (
    <div style={{ marginBottom: 32 }}>
      <div className="section-header">
        <h2 className="section-title">📅 Week Forecast</h2>
        <span className="section-badge">{data.daily.length} Days</span>
      </div>
      <div className="forecast-grid">
        {data.daily.map((day, i) => (
          <ForecastCard key={day.date} day={day} isToday={i === 0} />
        ))}
      </div>
    </div>
  );
}

function ForecastCard({ day, isToday }) {
  const emoji = getWeatherEmoji(day.weather.icon, day.weather.description);
  return (
    <div className={`forecast-card${isToday ? ' today' : ''}`}>
      <div className="forecast-day">{getDayName(day.date)}</div>
      <span className="forecast-emoji">{emoji}</span>
      <div className="forecast-desc">{day.weather.description}</div>
      <div className="forecast-temps">
        <span className="temp-high">{day.temp_max}°</span>
        <span className="temp-low">{day.temp_min}°</span>
      </div>
      {day.pop > 0 && (
        <div className="forecast-pop">
          💧 {day.pop}%
        </div>
      )}
      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 6 }}>
        💨 {day.wind_speed} km/h
      </div>
      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
        💧 {day.humidity}%
      </div>
    </div>
  );
}

function WeatherStats({ current }) {
  const { main, wind, visibility, clouds } = current;
  const humLabel = getHumidityLabel(main.humidity);

  const stats = [
    { key: 'humidity', icon: '💧', label: 'Humidity', value: main.humidity, unit: '%', sub: humLabel },
    { key: 'wind', icon: '💨', label: 'Wind Speed', value: Math.round(wind.speed * 3.6), unit: 'km/h', sub: getWindDirection(wind.deg) },
    { key: 'pressure', icon: '📊', label: 'Pressure', value: main.pressure, unit: 'hPa' },
    { key: 'visibility', icon: '👁️', label: 'Visibility', value: (visibility / 1000).toFixed(1), unit: 'km' },
    { key: 'clouds', icon: '☁️', label: 'Cloud Cover', value: clouds.all, unit: '%' },
    { key: 'temp', icon: '🌡️', label: 'Feels Like', value: Math.round(main.feels_like), unit: '°C' },
    { key: 'sunrise', icon: '🌅', label: 'High Temp', value: Math.round(main.temp_max), unit: '°C' },
    { key: 'sunset', icon: '🌇', label: 'Low Temp', value: Math.round(main.temp_min), unit: '°C' },
  ];

  return (
    <div className="stats-card">
      <div className="stats-title">📊 Atmospheric Details</div>
      <div className="stats-grid">
        {stats.map(s => (
          <div key={s.key} className={`stat-item ${s.key}`}>
            <span className="stat-icon">{s.icon}</span>
            <div className="stat-label">{s.label}</div>
            <div className="stat-value">
              {s.value}
              <span className="stat-unit">{s.unit}</span>
            </div>
            {s.sub && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{s.sub}</div>}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [cities, setCities] = useState([]);
  const [states, setStates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [currentWeather, setCurrentWeather] = useState(null);
  const [forecast, setForecast] = useState(null);

  useEffect(() => {
    fetchCitiesList().then(d => {
      setCities(d.cities);
      setStates(d.states);
    }).catch(() => {});
  }, []);

  const handleSearch = useCallback(async (city, state) => {
    setLoading(true);
    setError(null);
    setCurrentWeather(null);
    setForecast(null);
    try {
      const current = await fetchCurrentWeather(city, state);
      setCurrentWeather(current);
      const { lat, lon } = current.coord;
      const fc = await fetchForecast(lat, lon);
      setForecast(fc);
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Could not fetch weather data. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <div className="app-wrapper">
      <div className="app-content">
        {/* Header */}
        <header className="header">
          <div className="header-brand">
            <div className="header-logo">🌤️</div>
            <div>
              <h1 className="header-title">WeatherWave</h1>
              <p className="header-subtitle">India Weather Dashboard</p>
            </div>
          </div>
          <LiveClock />
        </header>

        {/* Search Panel */}
        <SearchPanel
          cities={cities}
          states={states}
          onSearch={handleSearch}
          loading={loading}
        />

        {/* Error State */}
        {error && (
          <div className="error-card" id="error-banner">
            <span className="error-icon">⚠️</span>
            <div>
              <div className="error-title">Something went wrong</div>
              <div className="error-msg">{error}</div>
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="loading-wrapper">
            <div className="spinner"></div>
            <p className="loading-text">Fetching weather data…</p>
          </div>
        )}

        {/* Weather Content */}
        {!loading && currentWeather && (
          <>
            <div className="weather-main">
              <CurrentWeatherCard data={currentWeather} />
              <WeatherStats current={currentWeather} />
            </div>
            <ForecastSection data={forecast} />
          </>
        )}

        {/* Empty State */}
        {!loading && !currentWeather && !error && (
          <div className="empty-state">
            <span className="empty-icon">🌍</span>
            <h3>Explore India's Weather</h3>
            <p>
              Select a state and city from the filters above, or type any city name to get real-time weather conditions and a 5-day forecast.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
