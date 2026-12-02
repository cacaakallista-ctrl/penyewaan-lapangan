import { createContext, useContext, useState } from 'react';
import { api } from './api.js';

const Ctx = createContext(null);

export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  // Setiap aplikasi dimuat, mulai sebagai pengunjung.
  const [user, setUser] = useState(() => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    return null;
  });

  async function login(username, password) {
    const d = await api('/auth/login', {
      method: 'POST',
      body: { username, password },
    });

    localStorage.setItem('token', d.token);
    localStorage.setItem('user', JSON.stringify(d.user));

    setUser(d.user);
    return d.user;
  }

  async function logout() {
    try {
      await api('/auth/logout', { method: 'POST' });
    } catch {
      // Logout lokal tetap dilakukan
    }

    localStorage.removeItem('user');
    localStorage.removeItem('token');

    setUser(null);
  }

  return (
    <Ctx.Provider value={{ user, login, logout }}>
      {children}
    </Ctx.Provider>
  );
}
