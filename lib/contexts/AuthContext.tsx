'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, LoginCredentials, AuthContextType } from '../types';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for existing session on mount
    const token = sessionStorage.getItem('auth-token');
    const userData = sessionStorage.getItem('user-data');
    
    if (token && userData) {
      try {
        setUser(JSON.parse(userData));
      } catch (error) {
        console.error('Failed to parse user data:', error);
        sessionStorage.removeItem('auth-token');
        sessionStorage.removeItem('user-data');
      }
    }
    
    setIsLoading(false);
  }, []);

  const login = async (credentials: LoginCredentials): Promise<{ success: boolean; error?: string }> => {
    try {
      // Mock authentication logic
      // Accept any email with password "password" or "password123"
      if (credentials.password === 'password' || credentials.password === 'password123') {
        const mockUser: User = {
          id: '1',
          email: credentials.email,
          name: credentials.email.split('@')[0].replace('.', ' ').split(' ').map(word =>
            word.charAt(0).toUpperCase() + word.slice(1)
          ).join(' ')
        };

        // Generate a mock token
        const mockToken = `mock-token-${Date.now()}`;

        // Store in session storage
        sessionStorage.setItem('auth-token', mockToken);
        sessionStorage.setItem('user-data', JSON.stringify(mockUser));

        setUser(mockUser);
        return { success: true };
      } else {
        throw new Error('Invalid password. Use "password" or "password123"');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Invalid email or password';
      console.error('Login failed:', errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  const logout = () => {
    sessionStorage.removeItem('auth-token');
    sessionStorage.removeItem('user-data');
    setUser(null);
  };

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    login,
    logout,
    isLoading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};