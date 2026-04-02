// Map OpenWeather icon codes and conditions to descriptive emojis
export const getWeatherEmoji = (iconCode, description = '') => {
  if (!iconCode) return '🌡️';
  const code = iconCode.replace('d', '').replace('n', '');
  const isNight = iconCode.endsWith('n');

  const map = {
    '01': isNight ? '🌙' : '☀️',
    '02': isNight ? '🌛' : '⛅',
    '03': '🌥️',
    '04': '☁️',
    '09': '🌧️',
    '10': isNight ? '🌧️' : '🌦️',
    '11': '⛈️',
    '13': '❄️',
    '50': '🌫️',
  };
  return map[code] || '🌡️';
};

export const getTemperatureColor = (temp) => {
  if (temp <= 5) return '#60a5fa';
  if (temp <= 15) return '#93c5fd';
  if (temp <= 22) return '#34d399';
  if (temp <= 28) return '#fbbf24';
  if (temp <= 35) return '#f97316';
  return '#ef4444';
};

export const getUVLevel = (uv) => {
  if (uv <= 2) return { label: 'Low', color: '#22c55e' };
  if (uv <= 5) return { label: 'Moderate', color: '#eab308' };
  if (uv <= 7) return { label: 'High', color: '#f97316' };
  if (uv <= 10) return { label: 'Very High', color: '#ef4444' };
  return { label: 'Extreme', color: '#a855f7' };
};

export const formatTime = (unixTimestamp, offsetSeconds = 0) => {
  const date = new Date((unixTimestamp + offsetSeconds) * 1000);
  const hours = String(date.getUTCHours()).padStart(2, '0');
  const mins = String(date.getUTCMinutes()).padStart(2, '0');
  return `${hours}:${mins}`;
};

export const formatDate = (dateStr) => {
  const date = new Date(dateStr + 'T00:00:00');
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  if (date.toDateString() === today.toDateString()) return 'Today';
  if (date.toDateString() === tomorrow.toDateString()) return 'Tomorrow';

  return date.toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' });
};

export const getDayName = (dateStr) => {
  const date = new Date(dateStr + 'T00:00:00');
  const today = new Date();
  if (date.toDateString() === today.toDateString()) return 'Today';
  return date.toLocaleDateString('en-IN', { weekday: 'short' }).toUpperCase();
};

export const getSunProgress = (sunriseTs, sunsetTs) => {
  const now = Date.now() / 1000;
  if (now < sunriseTs) return 0;
  if (now > sunsetTs) return 100;
  return Math.round(((now - sunriseTs) / (sunsetTs - sunriseTs)) * 100);
};

export const getWindDirection = (deg) => {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return dirs[Math.round(deg / 45) % 8];
};

export const getHumidityLabel = (h) => {
  if (h < 30) return 'Very Dry';
  if (h < 50) return 'Comfortable';
  if (h < 70) return 'Moderate';
  if (h < 85) return 'Humid';
  return 'Very Humid';
};
