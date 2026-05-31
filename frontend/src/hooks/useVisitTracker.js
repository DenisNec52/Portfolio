/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * HOOKS/USEVISITTRACKER.JS — Tracking automatico delle visite
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * COSA FA:
 * Hook che invia un evento "pageview" al backend ogni volta che cambia la rotta.
 * Inoltre espone una funzione `trackEvent(type, metadata)` per eventi custom
 * (click, download, ecc.) — viene esposta come funzione globale window.__track
 * così componenti non React (o pagine admin) possono chiamarla facilmente.
 *
 * SESSION ID:
 * Genera un UUID al primo load e lo salva in sessionStorage. Dura quanto la
 * sessione del tab. Permette al backend di raggruppare eventi della stessa
 * "sessione" senza usare cookie persistenti.
 *
 * QUANDO ESCLUDE IL TRACKING:
 * - Pagine /admin/* → non tracciamo le tue visite, sarebbero rumore
 * - Errori → silenziati per non disturbare UX
 *
 * COME SI USA:
 * Mettilo UNA volta in App.jsx come hook (non in render). Si attiva da solo.
 *   useVisitTracker();
 */

import { useEffect, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import analyticsApi from '../api/analyticsApi';

const SESSION_KEY = 'portfolio_session_id';

/**
 * Ottiene (o genera) il session ID salvato in sessionStorage.
 */
const getSessionId = () => {
  let id = sessionStorage.getItem(SESSION_KEY);
  if (!id) {
    // crypto.randomUUID() è disponibile in tutti i browser moderni dal 2022
    id = (typeof crypto !== 'undefined' && crypto.randomUUID)
      ? crypto.randomUUID()
      : Math.random().toString(36).slice(2) + Date.now().toString(36);
    sessionStorage.setItem(SESSION_KEY, id);
  }
  return id;
};

/**
 * Hook principale: traccia pageview a ogni cambio rotta.
 */
export const useVisitTracker = () => {
  const location = useLocation();

  // Funzione per tracciare un evento custom. useCallback per stabilità riferimento.
  const trackEvent = useCallback((type, metadata = {}) => {
    // Non tracciare nelle rotte admin
    if (location.pathname.startsWith('/admin')) return;

    analyticsApi.track({
      type,
      path: location.pathname,
      referrer: document.referrer,
      sessionId: getSessionId(),
      metadata,
    });
  }, [location.pathname]);

  // Effect: invia pageview a ogni cambio path
  useEffect(() => {
    // Skip rotte admin
    if (location.pathname.startsWith('/admin')) return;

    // Piccolo delay per evitare di spammare se l'utente "passa" su una rotta
    // con redirect immediato. 500ms è il minimo perché conti come "vista".
    const timeout = setTimeout(() => {
      analyticsApi.track({
        type: 'pageview',
        path: location.pathname,
        referrer: document.referrer,
        sessionId: getSessionId(),
      });
    }, 500);

    return () => clearTimeout(timeout);
  }, [location.pathname]);

  // Espone trackEvent globalmente (per uso da componenti non hook-aware)
  useEffect(() => {
    window.__trackEvent = trackEvent;
    return () => {
      delete window.__trackEvent;
    };
  }, [trackEvent]);

  return { trackEvent };
};

export default useVisitTracker;
