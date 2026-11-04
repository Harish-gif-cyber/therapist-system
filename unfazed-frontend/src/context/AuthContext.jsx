import React, { createContext, useContext, useState, useEffect } from 'react';
import axiosInstance from '../api/axiosInstance';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('unfazed_token') || null);
  const [entitlements, setEntitlements] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load current user profile & entitlements on start
  const fetchMe = async () => {
    try {
      if (!token) {
        setLoading(false);
        return;
      }
      const res = await axiosInstance.get('/auth/me');
      if (res.data.success) {
        setUser(res.data.therapist);
        setEntitlements(res.data.entitlements);
      }
    } catch (err) {
      console.error('Failed to load authenticated user:', err);
      logout();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMe();
  }, [token]);

  const login = async (email, password) => {
    const res = await axiosInstance.post('/auth/login', { email, password });
    if (res.data.success) {
      localStorage.setItem('unfazed_token', res.data.token);
      setToken(res.data.token);
      setUser(res.data.therapist);
      setEntitlements(res.data.entitlements);
      return res.data;
    }
    throw new Error(res.data.message || 'Login failed');
  };

  const register = async (formData) => {
    const res = await axiosInstance.post('/auth/register', formData);
    if (res.data.success) {
      localStorage.setItem('unfazed_token', res.data.token);
      setToken(res.data.token);
      setUser(res.data.therapist);
      setEntitlements(res.data.entitlements);
      return res.data;
    }
    throw new Error(res.data.message || 'Registration failed');
  };

  const logout = () => {
    localStorage.removeItem('unfazed_token');
    localStorage.removeItem('unfazed_user');
    setToken(null);
    setUser(null);
    setEntitlements(null);
  };

  const switchTier = async (newTier) => {
    const res = await axiosInstance.put('/auth/tier', { tier: newTier });
    if (res.data.success) {
      setUser(res.data.therapist);
      setEntitlements(res.data.entitlements);
      return res.data;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        entitlements,
        loading,
        login,
        register,
        logout,
        refreshMe: fetchMe,
        switchTier,
        isAuthenticated: !!token && !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
