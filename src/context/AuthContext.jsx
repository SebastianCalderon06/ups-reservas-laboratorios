import { createContext, useContext, useState, useEffect } from 'react';
import { seedDatabase } from '../db/db';
import { authRepository } from '../repositories/authRepository';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function init() {
      await seedDatabase();
      const savedUser = sessionStorage.getItem('ups_user');
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      }
      setLoading(false);
    }
    init();
  }, []);

  const login = async (correo, password) => {
    const loggedUser = await authRepository.login(correo, password);
    setUser(loggedUser);
    sessionStorage.setItem('ups_user', JSON.stringify(loggedUser));
    return loggedUser;
  };

  const logout = () => {
    setUser(null);
    sessionStorage.removeItem('ups_user');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);