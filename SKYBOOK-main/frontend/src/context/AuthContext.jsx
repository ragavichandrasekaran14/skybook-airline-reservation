import { createContext, useContext, useEffect, useState } from 'react';
import { userApi } from '../api/services';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('skybook_token'));
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('skybook_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('skybook_token')));

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    userApi
      .getProfile()
      .then((profile) => {
        setUser(profile);
        localStorage.setItem('skybook_user', JSON.stringify(profile));
      })
      .catch(() => {
        setToken(null);
        setUser(null);
        localStorage.removeItem('skybook_token');
        localStorage.removeItem('skybook_user');
      })
      .finally(() => setLoading(false));
  }, [token]);

  const loginSuccess = (authResponse) => {
    localStorage.setItem('skybook_token', authResponse.token);
    localStorage.setItem('skybook_user', JSON.stringify(authResponse.user));
    setToken(authResponse.token);
    setUser(authResponse.user);
  };

  const updateUser = (updatedProfile) => {
    localStorage.setItem('skybook_user', JSON.stringify(updatedProfile));
    setUser(updatedProfile);
  };

  const logout = () => {
    localStorage.removeItem('skybook_token');
    localStorage.removeItem('skybook_user');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        loading,
        isAuthenticated: Boolean(token && user),
        isAdmin: user?.role === 'ADMIN',
        loginSuccess,
        updateUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
