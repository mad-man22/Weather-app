import axios from 'axios';

const API_BASE = '/api';

export const fetchCitiesList = () =>
  axios.get(`${API_BASE}/cities/india`).then(r => r.data);

export const fetchCurrentWeather = (city, state) =>
  axios.get(`${API_BASE}/weather/current`, { params: { city, state } }).then(r => r.data);

export const fetchForecast = (lat, lon) =>
  axios.get(`${API_BASE}/weather/forecast`, { params: { lat, lon } }).then(r => r.data);

export const geocodeCity = (q) =>
  axios.get(`${API_BASE}/geocode`, { params: { q } }).then(r => r.data);
