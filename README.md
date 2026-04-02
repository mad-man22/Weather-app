# 🌤️ WeatherWave - India's Weather Dashboard

WeatherWave is a modern, high-performance weather visualization platform tailored for Indian cities. Built with a focus on real-time data accuracy and premium aesthetics, it provides comprehensive atmospheric insights and a 7-day forecast.

![WeatherWave Screenshot](https://raw.githubusercontent.com/mad-man22/Weather-app/main/public/favicon.svg)

## ✨ Features

- **Real-time Monitoring**: Instant updates for temperature, "Feels Like" conditions, and weather descriptions.
- **7-Day Forecast**: Visualized weekly predictions to help you plan ahead.
- **Deep Atmospheric Data**: 
  - Humidity levels with comfort labels
  - Wind speed and direction
  - Visibility benchmarks
  - Atmospheric pressure (hPa)
  - Cloud cover percentages
- **Solar Tracking**: Dynamic sunrise and sunset progress bars.
- **Smart Filtering**: Filter by Indian States and major cities or use the custom search.
- **Premium UI**: Glassmorphism design, dark mode, and smooth micro-animations.

## 🛠️ Tech Stack

- **Frontend**: React, Vite, Vanilla CSS (Glassmorphism)
- **Backend**: Node.js, Express.js
- **API**: OpenWeather API
- **Icons**: Lucide React & React Icons

## 🚀 Getting Started

### Prerequisites

- Node.js (v18+)
- npm or yarn
- An OpenWeather API Key ([Get one here](https://openweathermap.org/api))

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/mad-man22/Weather-app.git
   cd Weather-app
   ```

2. **Install dependencies**
   ```bash
   # Install root dependencies
   npm install

   # Install backend dependencies
   cd server
   npm install
   cd ..
   ```

3. **Environment Setup**
   Create a `.env` file inside the `server` directory:
   ```env
   OPENWEATHER_API_KEY=your_api_key_here
   PORT=5000
   ```

4. **Run the Application**

   Open two terminals:

   **Terminal 1 (Backend)**
   ```bash
   node server/index.js
   ```

   **Terminal 2 (Frontend)**
   ```bash
   npm run dev
   ```

   The application will be available at `http://localhost:5173`.

## 🛡️ Security

To prevent API key leakage, the frontend communicates with a Node.js proxy server. Never expose your `OPENWEATHER_API_KEY` in the frontend source code.

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---
Built with ❤️ for the Indian Developer Community.
