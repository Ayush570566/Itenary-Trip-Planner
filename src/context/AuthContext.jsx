import React, { createContext, useState, useEffect } from 'react';
import { supabase } from '../services/supabaseClient';
import axios from 'axios';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get the current session on mount
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        setToken(session.access_token);
        setUser({
          id: session.user.id,
          _id: session.user.id,
          email: session.user.email,
          name: session.user.user_metadata?.name || '',
          token: session.access_token,
        });
        axios.defaults.headers.common['Authorization'] = `Bearer ${session.access_token}`;
      }
      setLoading(false);
    });

    // Listen for auth state changes (login, logout, token refresh)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        const userData = {
          id: session.user.id,
          _id: session.user.id,
          email: session.user.email,
          name: session.user.user_metadata?.name || '',
          token: session.access_token,
        };
        setUser(userData);
        setToken(session.access_token);
        axios.defaults.headers.common['Authorization'] = `Bearer ${session.access_token}`;
      } else {
        setUser(null);
        setToken(null);
        delete axios.defaults.headers.common['Authorization'];
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // Called after backend login/register — syncs state
  const login = (userData) => {
    setUser(userData);
    setToken(userData.token);
    axios.defaults.headers.common['Authorization'] = `Bearer ${userData.token}`;
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setToken(null);
    delete axios.defaults.headers.common['Authorization'];
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
