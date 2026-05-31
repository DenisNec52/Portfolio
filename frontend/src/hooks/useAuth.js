/**
 * HOOKS/USEAUTH.JS — Hook helper per consumare AuthContext
 *
 * Invece di scrivere ovunque:
 *   import { useContext } from 'react';
 *   import { AuthContext } from '../context/AuthContext';
 *   const { user } = useContext(AuthContext);
 *
 * Scriviamo solo:
 *   import { useAuth } from '../hooks/useAuth';
 *   const { user } = useAuth();
 */

import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth deve essere usato dentro <AuthProvider>');
  }
  return ctx;
};

export default useAuth;
