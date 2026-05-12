import { useState } from 'react';
import "./App.css";

function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const API_KEY = "a8c3a2588b314b1484433137260605";

  // دالة البحث اليدوي
  const fetchWeather = async () => {
    if (!city) return;
    setLoading(true);
    setError(null);
    setWeather(null);
    try {
      const response = await fetch(`https://api.weatherapi.com/v1/forecast.json?key=${API_KEY}&q=${city}&days=3`);
      const data = await response.json();
      if (response.ok) {
        setWeather(data);
      } else {
        setError(data.error?.message || "City not found");
      }
    } catch (err) {
      setError("Network Error");
    } finally {
      setLoading(false);
    }
  };

  // دالة تحديد الموقع تلقائياً
  const getGeolocation = () => {
    if (!navigator.geolocation) {
      setError("Geolocation not supported");
      return;
    }
    setLoading(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const { latitude, longitude } = pos.coords;
      try {
        const response = await fetch(`https://api.weatherapi.com/v1/forecast.json?key=${API_KEY}&q=${latitude},${longitude}&days=3`);
        const data = await response.json();
        if (response.ok) {
          setWeather(data);
        } else {
          setError("Unable to get weather for your location");
        }
      } catch (err) {
        setError("Error fetching location weather");
      } finally {
        setLoading(false);
      }
    }, () => {
      setError("Location access denied");
      setLoading(false);
    });
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-900 px-4 py-10 font-sans text-gray-100">
      <div className="max-w-4xl w-full bg-gray-800 p-8 rounded-lg shadow-2xl">
        
        <h1 className="text-3xl font-bold mb-6 text-center text-white">Weather App</h1>
        
        <div className="flex mb-4 max-w-md mx-auto">
          <input 
            type="text" 
            placeholder='Enter city name...' 
            className="flex-grow p-2 rounded-l-md bg-gray-700 border-none focus:ring-2 focus:ring-blue-500 outline-none"
            onChange={(e) => setCity(e.target.value)} 
          />
          <button onClick={fetchWeather} className="px-4 bg-blue-600 hover:bg-blue-700 rounded-r-md transition-all">Search</button>
        </div>

        <button onClick={getGeolocation} className="w-full max-w-md mx-auto block py-2 mb-8 bg-green-600 hover:bg-green-700 rounded-lg transition-all">
          Get Current Location Weather
        </button>

        {loading && <p className="text-center animate-pulse text-blue-400">Loading...</p>}
        {error && <p className="text-red-500 font-bold text-center mb-4">{error}</p>}

        {weather && !error && (
          <div className="text-center">
            {/* الجزء العلوي: الطقس الحالي */}
            <div className="mb-8">
              <h2 className="text-3xl font-bold">{weather.location.name}, {weather.location.country}</h2>
              <div className="flex justify-center items-center gap-2">
                <img src={weather.current.condition.icon} alt="icon" className="w-16 h-16" />
                <span className="text-xl text-gray-300">{weather.current.condition.text}</span>
              </div>
              <p className="text-2xl mt-2 font-bold text-orange-400">{weather.current.temp_c}°C</p>
            </div>

            {/* توقعات 3 أيام */}
            <div className="border-t border-gray-700 pt-8">
              <h3 className="text-xl font-semibold mb-6">3-Days Forecast</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {weather.forecast.forecastday.map((day) => (
                  <div key={day.date} className="bg-gray-700 p-4 rounded-lg text-center shadow-md">
                    <p className="font-semibold text-blue-300 mb-2">{day.date}</p>
                    <img src={day.day.condition.icon} alt="icon" className="mx-auto w-12 h-12" />
                    <p className="text-sm italic mb-3">{day.day.condition.text}</p>
                    <div className="text-sm space-y-1">
                      <p>High: <span className="text-orange-400">{day.day.maxtemp_c}°C</span></p>
                      <p>Low: <span className="text-blue-400">{day.day.mintemp_c}°C</span></p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;