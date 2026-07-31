import React, { useState, useEffect } from 'react';
import { 
  Menu, 
  Calendar as CalendarIcon, 
  Wind, 
  Droplets, 
  Clock, 
  Home, 
  Search as SearchIcon, 
  Bell, 
  Map, 
  MapPin, 
  ChevronRight, 
  AlertTriangle, 
  CloudRain
} from 'lucide-react';
import { WeatherData, HourlyForecast, UserSession, FavoriteCity } from './types';
import { fetchWeather, searchCities } from './services/weatherApi';
import { getFavoriteCities, supabase } from './services/supabaseClient';
import { Weather3DIcon } from './components/Weather3DIcon';
import { HourlyCard } from './components/HourlyCard';
import { DrawerMenu } from './components/DrawerMenu';

export default function App() {
  const [activeTab, setActiveTab] = useState<'home' | 'search' | 'notifications' | 'map'>('home');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  
  // Weather state
  const [loading, setLoading] = useState(true);
  const [weather, setWeather] = useState<WeatherData>({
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
  });
  const [hourlyForecast, setHourlyForecast] = useState<HourlyForecast[]>([
    { time: '01:00', temperature: 24, weatherCode: 2, iconType: 'sunCloud' },
    { time: '02:00', temperature: 24, weatherCode: 0, iconType: 'sun' },
    { time: '03:00', temperature: 24, weatherCode: 2, iconType: 'moonCloud' },
    { time: '04:00', temperature: 24, weatherCode: 95, iconType: 'thunder' },
    { time: '05:00', temperature: 23, weatherCode: 61, iconType: 'rain' },
    { time: '06:00', temperature: 25, weatherCode: 0, iconType: 'sun' },
  ]);

  // User auth state
  const [userSession, setUserSession] = useState<UserSession>(() => {
    const saved = localStorage.getItem('clima_user');
    if (saved) {
      try { return { user: JSON.parse(saved) }; } catch (e) {}
    }
    return { user: null };
  });

  // Favorite cities state
  const [favorites, setFavorites] = useState<FavoriteCity[]>([]);

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [searching, setSearching] = useState(false);

  // Load weather for location
  const loadWeather = async (lat: number, lon: number, city: string, country: string) => {
    setLoading(true);
    const data = await fetchWeather(lat, lon, city, country);
    setWeather(data.current);
    setHourlyForecast(data.hourly);
    setLoading(false);
  };

  // Load initial weather & favorites
  useEffect(() => {
    loadWeather(-8.05428, -34.8813, 'Recife', 'Brazil');
    refreshFavoritesList();

    // Listen to Supabase Auth state if available
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUserSession({
          user: {
            id: session.user.id,
            email: session.user.email || '',
            name: session.user.email?.split('@')[0] || 'Usuário',
          },
        });
      }
    });

    return () => {
      authListener?.subscription.unsubscribe();
    };
  }, []);

  const refreshFavoritesList = async () => {
    const list = await getFavoriteCities(userSession.user?.id);
    setFavorites(list);
  };

  // Handle city search execution
  useEffect(() => {
    if (!searchQuery.trim() || searchQuery.trim().length < 2) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setSearching(true);
      const results = await searchCities(searchQuery);
      setSearchResults(results);
      setSearching(false);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSelectCityResult = (city: { name: string; country: string; latitude: number; longitude: number }) => {
    loadWeather(city.latitude, city.longitude, city.name, city.country);
    setSearchQuery('');
    setSearchResults([]);
    setActiveTab('home');
  };

  return (
    <div id="app-viewport" className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-2 sm:p-6 font-sans">
      
      {/* Mobile Device Frame */}
      <div
        id="mobile-phone-frame"
        className="relative w-full max-w-[380px] h-[780px] rounded-[48px] bg-[#0B1325] border-[10px] border-slate-900 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)] overflow-hidden flex flex-col select-none"
      >
        {/* Subtle Atmospheric Gradient Glows */}
        <div className="absolute top-[-10%] left-[-10%] w-[220px] h-[220px] rounded-full bg-purple-900/30 blur-[60px] pointer-events-none" />
        <div className="absolute bottom-[10%] right-[-10%] w-[240px] h-[240px] rounded-full bg-blue-900/30 blur-[70px] pointer-events-none" />

        {/* iOS Status Bar */}
        <div id="status-bar" className="w-full h-10 shrink-0 px-7 pt-2 flex items-center justify-between text-white text-[11px] font-semibold tracking-tight z-20">
          <span>9:41</span>
          {/* Notch Speaker */}
          <div className="w-20 h-4 bg-slate-950 rounded-b-xl flex items-center justify-center">
            <div className="w-8 h-1 bg-slate-800 rounded-full"></div>
          </div>
          <div className="flex items-center gap-1.5 text-[10px]">
            <span>📶</span>
            <span>📶</span>
            <span>🔋</span>
          </div>
        </div>

        {/* App Header (Hamburger | Title | Calendar) */}
        <header id="app-header" className="px-6 py-2 flex items-center justify-between shrink-0 z-20">
          <button
            id="open-hamburger-menu-btn"
            onClick={() => setIsDrawerOpen(true)}
            className="p-2 -ml-2 text-white/90 hover:text-white transition-transform active:scale-90"
            aria-label="Abrir Menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <h1 className="text-sm font-semibold text-white tracking-wide">Clima e Temporal</h1>

          <div className="relative flex items-center justify-center text-white/90 p-2 -mr-2">
            <CalendarIcon className="w-5 h-5" />
            <span className="absolute top-[13px] text-[8px] font-bold text-white">17</span>
          </div>
        </header>

        {/* Tab Views Content */}
        <div id="mobile-tab-viewport" className="flex-1 overflow-y-auto z-10 flex flex-col px-6 pt-2 pb-24 scrollbar-none">
          
          {/* HOME TAB */}
          {activeTab === 'home' && (
            <div id="home-view" className="flex-1 flex flex-col items-center text-center space-y-3">
              {/* Location Name */}
              <div className="flex items-center gap-1.5 mt-1">
                <h2 className="text-xl font-extrabold text-white tracking-tight">
                  {weather.city}, {weather.country}
                </h2>
              </div>

              {/* Main 3D Weather Illustration */}
              <div className="my-1 py-1 flex items-center justify-center transition-all duration-300">
                <Weather3DIcon
                  type={weather.weatherCode === 95 ? 'thunder' : weather.isDay ? 'sunCloud' : 'moonCloud'}
                  size={155}
                />
              </div>

              {/* Big Temperature */}
              <div className="flex flex-col items-center">
                <span className="text-6xl font-black text-white tracking-tighter leading-none drop-shadow-md">
                  {weather.temperature}°C
                </span>
                <span className="text-[12px] font-medium text-slate-300 mt-2 tracking-wide px-4">
                  {weather.condition}
                </span>
              </div>

              {/* Glassmorphic Metrics Bar (Wind | Humidity | Time) */}
              <div id="metrics-bar" className="w-full mt-3 py-2.5 px-4 bg-white/8 backdrop-blur-md rounded-full border border-white/10 flex items-center justify-around text-slate-200 text-xs shadow-lg">
                <div className="flex items-center gap-1.5 font-medium">
                  <Wind className="w-3.5 h-3.5 text-blue-300" />
                  <span>{weather.windSpeed}km/h</span>
                </div>

                <span className="text-white/20">|</span>

                <div className="flex items-center gap-1.5 font-medium">
                  <Droplets className="w-3.5 h-3.5 text-sky-400" />
                  <span>{weather.humidity}%</span>
                </div>

                <span className="text-white/20">|</span>

                <div className="flex items-center gap-1.5 font-medium">
                  <Clock className="w-3.5 h-3.5 text-amber-300" />
                  <span>{weather.time}</span>
                </div>
              </div>

              {/* "Próximas horas:" Label */}
              <div className="w-full flex items-center gap-1.5 pt-3 pb-1">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  Próximas horas:
                </span>
              </div>

              {/* Glassmorphic Horizontal Forecast Carousel */}
              <div id="hourly-carousel" className="w-full overflow-x-auto pb-2 scrollbar-none">
                <div className="flex items-center gap-2.5 min-w-max px-0.5">
                  {hourlyForecast.map((item, idx) => (
                    <HourlyCard key={idx} forecast={item} isActive={idx === 0} />
                  ))}
                </div>
              </div>

              {/* Scrollbar Line Indicator */}
              <div className="w-full bg-slate-800/80 h-1 rounded-full overflow-hidden mt-1">
                <div className="bg-white/80 h-full w-2/5 rounded-full"></div>
              </div>
            </div>
          )}

          {/* SEARCH TAB */}
          {activeTab === 'search' && (
            <div id="search-view" className="space-y-4 pt-2">
              <h2 className="text-base font-bold text-white">Buscar Cidades</h2>
              
              {/* Search Input */}
              <div className="relative">
                <SearchIcon className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  id="city-search-input"
                  type="text"
                  placeholder="Digite o nome da cidade (ex: São Paulo, Recife)"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-900/90 border border-slate-700/80 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                />
              </div>

              {/* Quick Selection Buttons */}
              <div className="space-y-2">
                <span className="text-[11px] text-slate-400 font-medium">Cidades Populares:</span>
                <div className="flex flex-wrap gap-2">
                  {[
                    { name: 'Recife', country: 'Brazil', lat: -8.05428, lon: -34.8813 },
                    { name: 'São Paulo', country: 'Brazil', lat: -23.5505, lon: -46.6333 },
                    { name: 'Rio de Janeiro', country: 'Brazil', lat: -22.9068, lon: -43.1729 },
                    { name: 'Lisboa', country: 'Portugal', lat: 38.7223, lon: -9.1393 },
                    { name: 'Nova York', country: 'EUA', lat: 40.7128, lon: -74.0060 },
                  ].map((c, i) => (
                    <button
                      key={i}
                      onClick={() => handleSelectCityResult({ name: c.name, country: c.country, latitude: c.lat, longitude: c.lon })}
                      className="text-xs bg-slate-800/60 hover:bg-slate-700 border border-slate-700/60 text-slate-200 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1"
                    >
                      <MapPin className="w-3 h-3 text-blue-400" />
                      <span>{c.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Search Results */}
              {searching ? (
                <div className="text-center py-6 text-slate-400 text-xs">Buscando localidades...</div>
              ) : (
                searchResults.length > 0 && (
                  <div className="bg-slate-900 border border-slate-800 rounded-xl divide-y divide-slate-800 overflow-hidden">
                    {searchResults.map((res, i) => (
                      <button
                        key={i}
                        onClick={() => handleSelectCityResult({ name: res.name, country: res.country, latitude: res.latitude, longitude: res.longitude })}
                        className="w-full p-3 text-left hover:bg-slate-800 transition-colors flex items-center justify-between"
                      >
                        <div>
                          <p className="text-xs font-semibold text-white">{res.name}</p>
                          <p className="text-[10px] text-slate-400">{res.admin1 ? `${res.admin1}, ` : ''}{res.country}</p>
                        </div>
                        <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                      </button>
                    ))}
                  </div>
                )
              )}
            </div>
          )}

          {/* NOTIFICATIONS TAB */}
          {activeTab === 'notifications' && (
            <div id="notifications-view" className="space-y-4 pt-2">
              <h2 className="text-base font-bold text-white">Alertas Meteorológicos</h2>
              
              <div className="space-y-3">
                <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-3.5 flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-xs font-bold text-amber-300">Alerta de Tempestade</h3>
                    <p className="text-[11px] text-slate-300 mt-0.5 leading-relaxed">
                      Previsão de chuva forte com relâmpagos para as próximas horas em {weather.city}.
                    </p>
                    <span className="text-[9px] text-slate-400 mt-1 block">Hoje às 11:30</span>
                  </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 flex items-start gap-3">
                  <CloudRain className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-xs font-bold text-white">Probabilidade de Chuva 20%</h3>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Umidade relativa do ar estável em {weather.humidity}%.
                    </p>
                    <span className="text-[9px] text-slate-500 mt-1 block">Hoje às 08:00</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* MAP TAB */}
          {activeTab === 'map' && (
            <div id="map-view" className="space-y-3 pt-2">
              <h2 className="text-base font-bold text-white">Radar de Precipitação</h2>
              
              <div className="relative w-full h-[320px] bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden flex flex-col justify-between p-4">
                <div className="z-10 flex items-center justify-between">
                  <span className="text-xs bg-slate-950/80 backdrop-blur-md px-3 py-1 rounded-full border border-slate-700 text-slate-200 font-medium">
                    📍 {weather.city}
                  </span>
                  <span className="text-[10px] bg-blue-600/80 text-white px-2.5 py-0.5 rounded-full font-semibold">
                    Ao Vivo
                  </span>
                </div>

                {/* Simulated Radar Visual Graphic */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-40">
                  <div className="w-64 h-64 border border-blue-500/30 rounded-full animate-ping"></div>
                  <div className="w-40 h-40 border border-purple-500/40 rounded-full absolute"></div>
                  <div className="w-20 h-20 bg-blue-500/20 rounded-full absolute blur-md"></div>
                </div>

                <div className="z-10 bg-slate-950/80 backdrop-blur-md p-3 rounded-xl border border-slate-800 text-xs space-y-1">
                  <p className="font-semibold text-white">Camada: Nuvens & Chuva</p>
                  <p className="text-[10px] text-slate-400">Coordenadas: {weather.latitude.toFixed(2)}, {weather.longitude.toFixed(2)}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Floating Glassmorphic Bottom Navigation Bar */}
        <nav id="bottom-tab-bar" className="absolute bottom-5 left-6 right-6 h-14 bg-[#141E30]/90 backdrop-blur-lg rounded-full border border-white/10 flex items-center justify-around px-2 z-30 shadow-2xl">
          <button
            id="tab-home"
            onClick={() => setActiveTab('home')}
            className={`p-2.5 rounded-full transition-all ${
              activeTab === 'home' ? 'text-white bg-white/15 shadow-sm scale-105' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Home className="w-5 h-5" />
          </button>

          <button
            id="tab-search"
            onClick={() => setActiveTab('search')}
            className={`p-2.5 rounded-full transition-all ${
              activeTab === 'search' ? 'text-white bg-white/15 shadow-sm scale-105' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <SearchIcon className="w-5 h-5" />
          </button>

          <button
            id="tab-notifications"
            onClick={() => setActiveTab('notifications')}
            className={`p-2.5 rounded-full transition-all relative ${
              activeTab === 'notifications' ? 'text-white bg-white/15 shadow-sm scale-105' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Bell className="w-5 h-5" />
            <span className="w-2 h-2 rounded-full bg-amber-400 absolute top-2 right-2"></span>
          </button>

          <button
            id="tab-map"
            onClick={() => setActiveTab('map')}
            className={`p-2.5 rounded-full transition-all ${
              activeTab === 'map' ? 'text-white bg-white/15 shadow-sm scale-105' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Map className="w-5 h-5" />
          </button>
        </nav>

        {/* Side Drawer Overlay */}
        <DrawerMenu
          isOpen={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
          userSession={userSession}
          onUserChange={setUserSession}
          favorites={favorites}
          onRefreshFavorites={refreshFavoritesList}
          onSelectCity={(fav) => loadWeather(fav.latitude, fav.longitude, fav.city_name, fav.country)}
          currentCityName={weather.city}
          currentCountry={weather.country}
          currentLat={weather.latitude}
          currentLon={weather.longitude}
        />
      </div>
    </div>
  );
}

