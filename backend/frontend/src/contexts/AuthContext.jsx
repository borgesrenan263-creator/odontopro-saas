import { createContext, useState, useContext, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext({});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('@OdontoPro:token');
    const userData = localStorage.getItem('@OdontoPro:user');
    if (token && userData) {
      try {
        setUser(JSON.parse(userData));
      } catch {
        setUser(null);
      }
    }
    setLoading(false);
  }, []);

  const signIn = async (email, senha) => {
    const response = await api.post('/auth/login', { email, senha });
    const { token, user } = response.data;
    localStorage.setItem('@OdontoPro:token', token);
    localStorage.setItem('@OdontoPro:user', JSON.stringify(user));
    setUser(user);
    return response.data;
  };

  const signOut = () => {
    localStorage.removeItem('@OdontoPro:token');
    localStorage.removeItem('@OdontoPro:user');
    setUser(null);
    window.location.href = '/login';
  };

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
