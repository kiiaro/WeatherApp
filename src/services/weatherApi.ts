import { WeatherData, HourlyForecast, CitySearchResult } from '../types';

// Map Open-Meteo weather codes to Portuguese descriptions and icon types
export function getWeatherDetails(code: number, isDay: boolean = true) {
  switch (code) {
    case 0:
      return { 
        condition: isDay ? 'Céu Limpo' : 'Noite Limpa', 
        iconType: (isDay ? 'sun' : 'moonCloud') as HourlyForecast['iconType'] 
      };
    case 1:
    case 2:
      return { 
        condition: isDay ? 'Parcialmente Nublado' : 'Poucas Nuvens', 
        iconType: (isDay ? 'sunCloud' : 'moonCloud') as HourlyForecast['iconType'] 
      };
    case 3:
      return { condition: 'Nublado', iconType: 'sunCloud' as HourlyForecast['iconType'] };
    case 45:
    case 48:
      return { condition: 'Nevoeiro', iconType: 'wind' as HourlyForecast['iconType'] };
    case 51:
    case 53:
    case 55:
      return { condition: 'Garoa Leve', iconType: 'rain' as HourlyForecast['iconType'] };
    case 61:
    case 63:
    case 65:
      return { condition: 'Chuva Moderada', iconType: 'rain' as HourlyForecast['iconType'] };
    case 80:
    case 81:
    case 82:
      return { condition: 'Pancadas de Chuva', iconType: 'rain' as HourlyForecast['iconType'] };
    case 95:
    case 96:
    case 99:
      return { condition: 'Chuva com Possíveis Tempestades', iconType: 'thunder' as HourlyForecast['iconType'] };
    default:
      return { condition: 'Ensolarado', iconType: 'sun' as HourlyForecast['iconType'] };
  }
}

// Fetch current weather and 24-hour forecast from Open-Meteo API
export async function fetchWeather(lat: number = -8.05428, lon: number = -34.8813, city: string = 'Recife', country: string = 'Brazil'): Promise<{ current: WeatherData; hourly: HourlyForecast[] }> {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,is_day,weather_code,wind_speed_10m&hourly=temperature_2m,weather_code,is_day&daily=temperature_2m_max,temperature_2m_min&timezone=auto`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch weather');
    
    const data = await res.json();
    const currentData = data.current;
    const isDay = currentData.is_day === 1;
    const { condition } = getWeatherDetails(currentData.weather_code, isDay);

    const now = new Date();
    const formattedTime = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

    const current: WeatherData = {
      city,
      country,
      temperature: Math.round(currentData.temperature_2m),
      condition,
      weatherCode: currentData.weather_code,
      windSpeed: Math.round(currentData.wind_speed_10m),
      humidity: Math.round(currentData.relative_humidity_2m),
      time: formattedTime,
      highTemp: Math.round(data.daily?.temperature_2m_max?.[0] ?? currentData.temperature_2m + 3),
      lowTemp: Math.round(data.daily?.temperature_2m_min?.[0] ?? currentData.temperature_2m - 3),
      isDay,
      latitude: lat,
      longitude: lon,
    };

    // Parse next 12 hours
    const hourlyTimes: string[] = data.hourly.time || [];
    const hourlyTemps: number[] = data.hourly.temperature_2m || [];
    const hourlyCodes: number[] = data.hourly.weather_code || [];
    const hourlyIsDay: number[] = data.hourly.is_day || [];

    const currentHourStr = now.toISOString().substring(0, 13); // "2026-07-29T06"
    let startIndex = hourlyTimes.findIndex(t => t.startsWith(currentHourStr));
    if (startIndex === -1) startIndex = 0;

    const hourly: HourlyForecast[] = [];
    for (let i = startIndex; i < Math.min(startIndex + 8, hourlyTimes.length); i++) {
      const timeObj = new Date(hourlyTimes[i]);
      const hourLabel = timeObj.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
      const itemIsDay = hourlyIsDay[i] === 1;
      const { iconType } = getWeatherDetails(hourlyCodes[i], itemIsDay);

      hourly.push({
        time: hourLabel,
        temperature: Math.round(hourlyTemps[i]),
        weatherCode: hourlyCodes[i],
        iconType,
      });
    }

    return { current, hourly };
  } catch (err) {
    console.warn('Weather API error, using default Recife dataset:', err);
    // Fallback data matching Figma design default (Recife, 24°C, Chuva com Possíveis Tempestades)
    return {
      current: {
        city: 'Recife',
        country: 'Brazil',
        temperature: 24,
        condition: 'Chuva com Possíveis Tempestades',
        weatherCode: 95,
        windSpeed: 20,
        humidity: 20,
        time: '12:00',
        highTemp: 28,
        lowTemp: 22,
        isDay: true,
        latitude: -8.05428,
        longitude: -34.8813,
      },
      hourly: [
        { time: '01:00', temperature: 24, weatherCode: 2, iconType: 'sunCloud' },
        { time: '02:00', temperature: 24, weatherCode: 0, iconType: 'sun' },
        { time: '03:00', temperature: 24, weatherCode: 2, iconType: 'moonCloud' },
        { time: '04:00', temperature: 24, weatherCode: 95, iconType: 'thunder' },
        { time: '05:00', temperature: 23, weatherCode: 61, iconType: 'rain' },
        { time: '06:00', temperature: 25, weatherCode: 0, iconType: 'sun' },
      ],
    };
  }
}

// Search cities using Open-Meteo Geocoding API
export async function searchCities(query: string): Promise<CitySearchResult[]> {
  if (!query || query.trim().length < 2) return [];
  try {
    const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=pt&format=json`);
    if (!res.ok) return [];
    const data = await res.json();
    if (!data.results) return [];

    return data.results.map((item: any) => ({
      name: item.name,
      country: item.country || 'Brasil',
      admin1: item.admin1,
      latitude: item.latitude,
      longitude: item.longitude,
    }));
  } catch (e) {
    console.error('City search error:', e);
    return [];
  }
}
