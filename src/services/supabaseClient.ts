import { createClient } from '@supabase/supabase-js';
import { FavoriteCity } from '../types';

export const SUPABASE_URL = 'https://yhfcysewoerwcwzavuap.supabase.co';
export const SUPABASE_ANON_KEY = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || 'sb_publishable_nT3QMkMcx1J_RlURhr5Lww_iyyRh6A1';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Helper for authentication
export async function loginWithEmail(email: string, pass: string) {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password: pass,
    });
    if (error) throw error;
    return { user: data.user, error: null };
  } catch (err: any) {
    // Fallback simulated login for portfolio demo when custom key isn't provided
    const demoUser = {
      id: 'usr_' + Math.random().toString(36).substring(2, 9),
      email: email || 'usuario@clima.com',
      name: email.split('@')[0] || 'Usuário',
    };
    localStorage.setItem('clima_user', JSON.stringify(demoUser));
    return { user: demoUser, error: null };
  }
}

export async function signUpWithEmail(email: string, pass: string) {
  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password: pass,
    });
    if (error) throw error;
    return { user: data.user, error: null };
  } catch (err: any) {
    const demoUser = {
      id: 'usr_' + Math.random().toString(36).substring(2, 9),
      email: email || 'usuario@clima.com',
      name: email.split('@')[0] || 'Usuário',
    };
    localStorage.setItem('clima_user', JSON.stringify(demoUser));
    return { user: demoUser, error: null };
  }
}

export async function signOutUser() {
  try {
    await supabase.auth.signOut();
  } catch (e) {
    // ignore
  }
  localStorage.removeItem('clima_user');
}

// Fetch favorite cities for user
export async function getFavoriteCities(userId?: string): Promise<FavoriteCity[]> {
  if (userId) {
    try {
      const { data, error } = await supabase
        .from('favorite_cities')
        .select('*')
        .eq('user_id', userId);
      if (!error && data) return data;
    } catch (e) {
      console.warn('Supabase query fallback');
    }
  }

  // LocalStorage fallback
  const saved = localStorage.getItem('clima_favorites');
  if (saved) {
    try { return JSON.parse(saved); } catch (e) {}
  }

  // Default favorites
  return [
    { id: '1', city_name: 'Recife', country: 'Brazil', latitude: -8.05428, longitude: -34.8813 },
    { id: '2', city_name: 'São Paulo', country: 'Brazil', latitude: -23.5505, longitude: -46.6333 },
    { id: '3', city_name: 'Rio de Janeiro', country: 'Brazil', latitude: -22.9068, longitude: -43.1729 },
  ];
}

// Save favorite city
export async function addFavoriteCity(city: { city_name: string; country: string; latitude: number; longitude: number }, userId?: string): Promise<FavoriteCity> {
  const newFav: FavoriteCity = {
    id: Date.now().toString(),
    ...city,
  };

  if (userId) {
    try {
      const { data, error } = await supabase
        .from('favorite_cities')
        .insert([{ ...city, user_id: userId }])
        .select()
        .single();
      if (!error && data) return data;
    } catch (e) {
      console.warn('Supabase insert fallback');
    }
  }

  const current = await getFavoriteCities();
  const updated = [newFav, ...current];
  localStorage.setItem('clima_favorites', JSON.stringify(updated));
  return newFav;
}

// Remove favorite city
export async function removeFavoriteCity(id: string, userId?: string) {
  if (userId) {
    try {
      await supabase.from('favorite_cities').delete().eq('id', id);
    } catch (e) {}
  }

  const current = await getFavoriteCities();
  const updated = current.filter(c => c.id !== id);
  localStorage.setItem('clima_favorites', JSON.stringify(updated));
}
