export interface WeatherData {
  city: string;
  country: string;
  temperature: number;
  condition: string;
  weatherCode: number;
  windSpeed: number; // km/h
  humidity: number; // %
  time: string; // HH:mm
  highTemp: number;
  lowTemp: number;
  isDay: boolean;
  latitude: number;
  longitude: number;
}

export interface HourlyForecast {
  time: string;
  temperature: number;
  weatherCode: number;
  iconType: 'thunder' | 'sun' | 'sunCloud' | 'moonCloud' | 'rain' | 'snow' | 'wind';
}

export interface CitySearchResult {
  name: string;
  country: string;
  admin1?: string;
  latitude: number;
  longitude: number;
}

export interface FavoriteCity {
  id: string;
  city_name: string;
  country: string;
  latitude: number;
  longitude: number;
  created_at?: string;
}

export interface UserSession {
  user: {
    id: string;
    email: string;
    name?: string;
  } | null;
}
