
const weatherDiv = document.getElementById('weather');
const forecastDiv = document.getElementById('forecast');

async function getCoords(city)
{
  const response = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`
  );
  const data = await response.json();
  if (!data.results || !data.results.length) return null;
  return data.results[0];
}

async function getWeather(lat, lon)
{
  const response = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&daily=temperature_2m_max,temperature_2m_min,weathercode&forecast_days=3&timezone=auto`
  );
  return await response.json();
}


// Weather code mapping from Open-Meteo documentation:
// https://open-meteo.com/en/docs#weather_variable_documentation
function weatherIcon(code)
{
  const icons = {
    0: '☀️', 1: '🌤️', 2: '⛅', 3: '☁️',
    45: '🌫️', 48: '🌫️',
    51: '🌦️', 53: '🌦️', 55: '🌦️',
    56: '🌧️', 57: '🌧️',
    61: '🌦️', 63: '🌧️', 65: '🌧️',
    66: '🌧️', 67: '🌧️',
    71: '🌨️', 73: '🌨️', 75: '🌨️', 77: '🌨️',
    80: '🌦️', 81: '🌧️', 82: '🌧️',
    85: '🌨️', 86: '🌨️',
    95: '⛈️', 96: '⛈️', 99: '⛈️'
  };
  return icons[code] || '❓';
}


async function showTallinnWeather()
{
  weatherDiv.textContent = 'Laen...';
  forecastDiv.innerHTML = '';
  const location = await getCoords('Tallinn');
  if (!location) {
    weatherDiv.textContent = 'Linna ei leitud';
    return;
  }
  const weather = await getWeather(location.latitude, location.longitude);
  const current = weather.current_weather;
  weatherDiv.innerHTML = `${weatherIcon(current.weathercode)} ${Math.round(current.temperature)}°C, Tallinn`;
  forecastDiv.innerHTML = weather.daily.time
    .map((date, i) =>
      `<div class="forecast-day">
        <div>${new Date(date).toLocaleDateString('et-EE', { weekday: 'long' })}</div>
        <div class="temp">${Math.round(weather.daily.temperature_2m_min[i])}°/${Math.round(weather.daily.temperature_2m_max[i])}°</div>
        <div>${weatherIcon(weather.daily.weathercode[i])}</div>
      </div>`
    )
    .join('');
}

showTallinnWeather();
