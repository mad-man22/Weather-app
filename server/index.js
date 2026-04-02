const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const cors = require('cors');
const axios = require('axios');

const app = express();
const PORT = process.env.PORT || 5000;
const API_KEY = process.env.OPENWEATHER_API_KEY;
const BASE_URL = 'https://api.openweathermap.org';

app.use(cors());
app.use(express.json());

// Get current weather by city name
app.get('/api/weather/current', async (req, res) => {
  const { city, state, country = 'IN' } = req.query;
  if (!city) return res.status(400).json({ error: 'City is required' });

  const query = state ? `${city},${state},${country}` : `${city},${country}`;

  try {
    const response = await axios.get(`${BASE_URL}/data/2.5/weather`, {
      params: { q: query, appid: API_KEY, units: 'metric' }
    });
    res.json(response.data);
  } catch (err) {
    const status = err.response?.status || 500;
    res.status(status).json({ error: err.response?.data?.message || 'Failed to fetch weather' });
  }
});

// Get 5-day / 3-hour forecast (free tier) — we group by day to get 7+ days equivalent
app.get('/api/weather/forecast', async (req, res) => {
  const { lat, lon } = req.query;
  if (!lat || !lon) return res.status(400).json({ error: 'lat and lon are required' });

  try {
    // Try One Call API 3.0 first (requires subscription), fallback to forecast
    const response = await axios.get(`${BASE_URL}/data/2.5/forecast`, {
      params: { lat, lon, appid: API_KEY, units: 'metric', cnt: 40 }
    });

    // Group by date
    const grouped = {};
    response.data.list.forEach(item => {
      const date = item.dt_txt.split(' ')[0];
      if (!grouped[date]) grouped[date] = [];
      grouped[date].push(item);
    });

    const daily = Object.entries(grouped).map(([date, items]) => {
      const temps = items.map(i => i.main.temp);
      const maxTemp = Math.max(...temps);
      const minTemp = Math.min(...temps);
      // pick the midday reading if available
      const noon = items.find(i => i.dt_txt.includes('12:00:00')) || items[Math.floor(items.length / 2)];
      return {
        date,
        temp_max: Math.round(maxTemp),
        temp_min: Math.round(minTemp),
        temp: Math.round(noon.main.temp),
        feels_like: Math.round(noon.main.feels_like),
        humidity: noon.main.humidity,
        wind_speed: Math.round(noon.wind.speed * 3.6), // m/s to km/h
        weather: noon.weather[0],
        pop: Math.round((noon.pop || 0) * 100), // precipitation %
        visibility: noon.visibility,
        pressure: noon.main.pressure,
      };
    });

    res.json({ city: response.data.city, daily });
  } catch (err) {
    const status = err.response?.status || 500;
    res.status(status).json({ error: err.response?.data?.message || 'Failed to fetch forecast' });
  }
});

// Search cities (geocoding)
app.get('/api/geocode', async (req, res) => {
  const { q } = req.query;
  if (!q) return res.status(400).json({ error: 'Query is required' });

  try {
    const response = await axios.get(`${BASE_URL}/geo/1.0/direct`, {
      params: { q, limit: 10, appid: API_KEY }
    });
    res.json(response.data);
  } catch (err) {
    res.status(500).json({ error: 'Geocoding failed' });
  }
});

// Get popular Indian cities list
app.get('/api/cities/india', async (req, res) => {
  const cities = [
    { name: 'Mumbai', state: 'Maharashtra' },
    { name: 'Delhi', state: 'Delhi' },
    { name: 'Bangalore', state: 'Karnataka' },
    { name: 'Hyderabad', state: 'Telangana' },
    { name: 'Ahmedabad', state: 'Gujarat' },
    { name: 'Chennai', state: 'Tamil Nadu' },
    { name: 'Kolkata', state: 'West Bengal' },
    { name: 'Pune', state: 'Maharashtra' },
    { name: 'Jaipur', state: 'Rajasthan' },
    { name: 'Lucknow', state: 'Uttar Pradesh' },
    { name: 'Kanpur', state: 'Uttar Pradesh' },
    { name: 'Nagpur', state: 'Maharashtra' },
    { name: 'Indore', state: 'Madhya Pradesh' },
    { name: 'Thane', state: 'Maharashtra' },
    { name: 'Bhopal', state: 'Madhya Pradesh' },
    { name: 'Visakhapatnam', state: 'Andhra Pradesh' },
    { name: 'Pimpri-Chinchwad', state: 'Maharashtra' },
    { name: 'Patna', state: 'Bihar' },
    { name: 'Vadodara', state: 'Gujarat' },
    { name: 'Ghaziabad', state: 'Uttar Pradesh' },
    { name: 'Ludhiana', state: 'Punjab' },
    { name: 'Agra', state: 'Uttar Pradesh' },
    { name: 'Nashik', state: 'Maharashtra' },
    { name: 'Faridabad', state: 'Haryana' },
    { name: 'Meerut', state: 'Uttar Pradesh' },
    { name: 'Rajkot', state: 'Gujarat' },
    { name: 'Varanasi', state: 'Uttar Pradesh' },
    { name: 'Srinagar', state: 'Jammu & Kashmir' },
    { name: 'Aurangabad', state: 'Maharashtra' },
    { name: 'Dhanbad', state: 'Jharkhand' },
    { name: 'Amritsar', state: 'Punjab' },
    { name: 'Allahabad', state: 'Uttar Pradesh' },
    { name: 'Ranchi', state: 'Jharkhand' },
    { name: 'Howrah', state: 'West Bengal' },
    { name: 'Coimbatore', state: 'Tamil Nadu' },
    { name: 'Jabalpur', state: 'Madhya Pradesh' },
    { name: 'Gwalior', state: 'Madhya Pradesh' },
    { name: 'Vijayawada', state: 'Andhra Pradesh' },
    { name: 'Jodhpur', state: 'Rajasthan' },
    { name: 'Madurai', state: 'Tamil Nadu' },
    { name: 'Chandigarh', state: 'Chandigarh' },
    { name: 'Kochi', state: 'Kerala' },
    { name: 'Thiruvananthapuram', state: 'Kerala' },
    { name: 'Guwahati', state: 'Assam' },
    { name: 'Dehradun', state: 'Uttarakhand' },
    { name: 'Shimla', state: 'Himachal Pradesh' },
    { name: 'Bhubaneswar', state: 'Odisha' },
    { name: 'Raipur', state: 'Chhattisgarh' },
    { name: 'Mysore', state: 'Karnataka' },
    { name: 'Mangalore', state: 'Karnataka' },
  ];
  const states = [...new Set(cities.map(c => c.state))].sort();
  res.json({ cities, states });
});

app.listen(PORT, () => {
  console.log(`🌤️  Weather API server running on port ${PORT}`);
});
