import React, { useState } from 'react';
import { User, LogOut, Star, Plus, X, Lock, Mail, ChevronRight, CheckCircle, ShieldCheck } from 'lucide-react';
import { UserSession, FavoriteCity } from '../types';
import { loginWithEmail, signUpWithEmail, signOutUser, addFavoriteCity, removeFavoriteCity } from '../services/supabaseClient';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  userSession: UserSession;
  onUserChange: (session: UserSession) => void;
  favorites: FavoriteCity[];
  onRefreshFavorites: () => void;
  onSelectCity: (city: FavoriteCity) => void;
  currentCityName: string;
  currentCountry: string;
  currentLat: number;
  currentLon: number;
}

export const DrawerMenu: React.FC<Props> = ({
  isOpen,
  onClose,
  userSession,
  onUserChange,
  favorites,
  onRefreshFavorites,
  onSelectCity,
  currentCityName,
  currentCountry,
  currentLat,
  currentLon,
}) => {
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    setAuthLoading(true);
    setAuthError(null);

    const res = isSignUp
      ? await signUpWithEmail(email, password)
      : await loginWithEmail(email, password);

    setAuthLoading(false);

    if (res.error) {
      setAuthError(res.error.message || 'Erro na autenticação');
    } else if (res.user) {
      onUserChange({
        user: {
          id: res.user.id,
          email: res.user.email || email,
          name: res.user.email ? res.user.email.split('@')[0] : 'Usuário',
        },
      });
      setShowAuthModal(false);
      setEmail('');
      setPassword('');
      showToast('Autenticado com sucesso!');
      onRefreshFavorites();
    }
  };

  const handleLogout = async () => {
    await signOutUser();
    onUserChange({ user: null });
    showToast('Sessão encerrada');
  };

  const isCurrentFavorite = favorites.some(
    f => f.city_name.toLowerCase() === currentCityName.toLowerCase()
  );

  const handleToggleCurrentFavorite = async () => {
    if (isCurrentFavorite) {
      const match = favorites.find(f => f.city_name.toLowerCase() === currentCityName.toLowerCase());
      if (match) {
        await removeFavoriteCity(match.id, userSession.user?.id);
        showToast(`${currentCityName} removido dos favoritos`);
      }
    } else {
      await addFavoriteCity(
        {
          city_name: currentCityName,
          country: currentCountry,
          latitude: currentLat,
          longitude: currentLon,
        },
        userSession.user?.id
      );
      showToast(`${currentCityName} adicionado aos favoritos!`);
    }
    onRefreshFavorites();
  };

  return (
    <>
      {/* Overlay Backdrop */}
      <div
        id="drawer-overlay-backdrop"
        onClick={onClose}
        className="absolute inset-0 z-40 bg-black/60 backdrop-blur-xs transition-opacity"
      />

      {/* Drawer Panel - Exact Figma styling matching second screen mockup */}
      <aside
        id="side-drawer-panel"
        className="absolute top-0 left-0 bottom-0 w-[78%] max-w-[280px] z-50 bg-[#121A29] border-r border-slate-800/80 p-6 flex flex-col justify-between shadow-2xl animate-slide-in-left"
      >
        {/* Close Button Top Right */}
        <button
          id="close-drawer-btn"
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-white p-1 rounded-full transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Top Header / Profile Section */}
        <div className="mt-8 flex flex-col items-center text-center">
          {/* Avatar Circle */}
          <div className="w-20 h-20 rounded-full bg-slate-200 overflow-hidden border-2 border-slate-700 shadow-md flex items-center justify-center">
            {userSession.user ? (
              <div className="w-full h-full bg-indigo-600 flex items-center justify-center text-white font-bold text-2xl">
                {userSession.user.name?.charAt(0).toUpperCase() || 'U'}
              </div>
            ) : (
              <svg viewBox="0 0 100 100" className="w-full h-full">
                <circle cx="50" cy="50" r="50" fill="#E2E8F0" />
                <circle cx="50" cy="40" r="18" fill="#F87171" opacity="0.8" />
                <path d="M50 32 A8 8 0 0 1 50 48 A8 8 0 0 1 50 32 Z" fill="#FCA5A5" />
                <ellipse cx="50" cy="80" rx="30" ry="20" fill="#475569" />
              </svg>
            )}
          </div>

          {/* User Info / Entrar Button */}
          {userSession.user ? (
            <div className="mt-4 w-full">
              <h3 className="text-sm font-semibold text-white truncate">{userSession.user.name || 'Usuário'}</h3>
              <p className="text-xs text-slate-400 truncate">{userSession.user.email}</p>

              <div className="mt-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-medium">
                <ShieldCheck className="w-3 h-3" />
                <span>Conta Verificada</span>
              </div>
            </div>
          ) : (
            <div className="mt-6 w-full space-y-2">
              {/* "Entrar" Pill Button (Matching Figma) */}
              <button
                id="drawer-entrar-btn"
                onClick={() => {
                  setIsSignUp(false);
                  setShowAuthModal(true);
                }}
                className="w-full bg-[#2B5689] hover:bg-[#3466A2] text-white font-semibold text-sm py-2.5 px-6 rounded-full shadow-lg shadow-blue-900/30 transition-all transform active:scale-95"
              >
                Entrar
              </button>

              {/* "Já tenho Conta" Link (Matching Figma) */}
              <button
                id="drawer-ja-tenho-conta-btn"
                onClick={() => {
                  setIsSignUp(false);
                  setShowAuthModal(true);
                }}
                className="text-[11px] text-slate-400 hover:text-slate-200 transition-colors underline decoration-slate-600 block mx-auto"
              >
                Já tenho Conta
              </button>
            </div>
          )}
        </div>

        {/* Middle Section: Favorite Cities */}
        <div className="my-6 flex-1 overflow-y-auto pr-1 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
              Cidades Favoritas
            </span>

            <button
              id="add-current-fav-btn"
              onClick={handleToggleCurrentFavorite}
              className={`text-[10px] px-2 py-0.5 rounded-full border transition-all flex items-center gap-1 ${
                isCurrentFavorite
                  ? 'border-amber-500/40 text-amber-400 bg-amber-500/10'
                  : 'border-slate-700 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Plus className="w-3 h-3" />
              <span>{isCurrentFavorite ? 'Favorito' : 'Salvar'}</span>
            </button>
          </div>

          <div className="space-y-1.5">
            {favorites.length === 0 ? (
              <p className="text-xs text-slate-500 py-2">Nenhuma cidade salva ainda.</p>
            ) : (
              favorites.map(fav => (
                <button
                  key={fav.id}
                  id={`select-fav-${fav.id}`}
                  onClick={() => {
                    onSelectCity(fav);
                    onClose();
                  }}
                  className="w-full flex items-center justify-between p-2 rounded-lg bg-slate-800/40 hover:bg-slate-800 border border-slate-800 text-left transition-colors group"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-slate-200 truncate group-hover:text-white">
                      {fav.city_name}
                    </p>
                    <p className="text-[10px] text-slate-400">{fav.country}</p>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-slate-300 shrink-0" />
                </button>
              ))
            )}
          </div>
        </div>

        {/* Footer Logout / Version */}
        <div className="border-t border-slate-800 pt-4 flex items-center justify-between">
          {userSession.user ? (
            <button
              id="drawer-logout-btn"
              onClick={handleLogout}
              className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1.5 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sair da conta</span>
            </button>
          ) : (
            <span className="text-[10px] text-slate-500">Clima e Temporal v1.0</span>
          )}
          <span className="text-[10px] text-slate-600 font-mono">v1.0</span>
        </div>
      </aside>

      {/* Auth Modal */}
      {showAuthModal && (
        <div id="auth-modal-overlay" className="absolute inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#1A2436] border border-slate-700/80 rounded-2xl w-full max-w-sm p-6 shadow-2xl relative space-y-4">
            <button
              id="close-auth-modal-btn"
              onClick={() => setShowAuthModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="text-center space-y-1">
              <h2 className="text-base font-bold text-white">
                {isSignUp ? 'Criar Conta' : 'Acessar Clima e Temporal'}
              </h2>
              <p className="text-xs text-slate-400">
                Previsões e favoritos sincronizados
              </p>
            </div>

            {authError && (
              <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-xs p-2.5 rounded-lg">
                {authError}
              </div>
            )}

            <form onSubmit={handleAuth} className="space-y-3">
              <div>
                <label className="block text-xs text-slate-300 mb-1">E-mail</label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    id="auth-email-input"
                    type="email"
                    required
                    placeholder="seu@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1">Senha</label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    id="auth-password-input"
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <button
                id="submit-auth-btn"
                type="submit"
                disabled={authLoading}
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs py-2.5 rounded-lg shadow-md transition-colors flex items-center justify-center gap-2 mt-2"
              >
                {authLoading ? 'Conectando...' : isSignUp ? 'Cadastrar' : 'Entrar na Conta'}
              </button>
            </form>

            <div className="text-center pt-2 border-t border-slate-800">
              <button
                id="toggle-auth-mode-btn"
                onClick={() => {
                  setIsSignUp(!isSignUp);
                  setAuthError(null);
                }}
                className="text-xs text-slate-400 hover:text-blue-400 transition-colors"
              >
                {isSignUp ? 'Já tem uma conta? Faça Login' : 'Não tem conta? Cadastre-se'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toastMsg && (
        <div className="absolute bottom-16 left-1/2 -translate-x-1/2 z-50 bg-slate-900 border border-slate-700 text-white text-xs px-3 py-2 rounded-full shadow-lg flex items-center gap-1.5">
          <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
          <span>{toastMsg}</span>
        </div>
      )}
    </>
  );
};
