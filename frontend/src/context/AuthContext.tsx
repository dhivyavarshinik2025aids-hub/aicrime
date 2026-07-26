import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

// Set up default axios base URL pointing to local FastAPI backend
axios.defaults.baseURL = 'http://127.0.0.1:8000';

interface User {
  email: string;
  role: string;
  name: string;
}

interface AuthContextType {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  registerUser: (userData: any) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(localStorage.getItem('ksp_token'));
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initializeAuth = async () => {
      const storedToken = localStorage.getItem('ksp_token');
      const storedUser = localStorage.getItem('ksp_user');
      
      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
        axios.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
      } else {
        logout();
      }
      setIsLoading(false);
    };
    initializeAuth();
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const response = await axios.post('/api/auth/login', { email, password });
      const { access_token, role, name } = response.data;
      
      localStorage.setItem('ksp_token', access_token);
      const userProfile = { email, role, name };
      localStorage.setItem('ksp_user', JSON.stringify(userProfile));
      
      setToken(access_token);
      setUser(userProfile);
      axios.defaults.headers.common['Authorization'] = `Bearer ${access_token}`;
      return true;
    } catch (error: any) {
      console.error('Login failed', error);
      if (axios.isAxiosError(error)) {
        console.error('Login error response:', error.response);
        console.error('Login error status:', error.response?.status);
        console.error('Login error data:', error.response?.data);
      }
      return false;
    }
  };

  const registerUser = async (userData: any): Promise<boolean> => {
    try {
      await axios.post('/api/auth/register', userData);
      return true;
    } catch (error) {
      console.error('Registration failed', error);
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem('ksp_token');
    localStorage.removeItem('ksp_user');
    setToken(null);
    setUser(null);
    delete axios.defaults.headers.common['Authorization'];
  };

  return (
    <AuthContext.Provider value={{
      token,
      user,
      isAuthenticated: !!token,
      isLoading,
      login,
      logout,
      registerUser
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
