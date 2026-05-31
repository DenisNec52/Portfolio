/**
 * UTILS/CONSTANTS.JS — Costanti riutilizzabili nell'app
 */

// Categorie skill: usate per raggruppamento e filtri
export const SKILL_CATEGORIES = {
  webdev: { label: 'Web Development', icon: 'fas fa-code', color: 'var(--color-accent)' },
  industrial: { label: 'Industriale & Saldatura', icon: 'fas fa-fire', color: 'var(--color-warm)' },
  digital: { label: 'Competenze Digitali', icon: 'fas fa-laptop', color: 'var(--color-primary)' },
  languages: { label: 'Lingue', icon: 'fas fa-language', color: 'var(--color-success)' },
  other: { label: 'Altre', icon: 'fas fa-star', color: 'var(--color-text-muted)' },
};

// Categorie progetto
export const PROJECT_CATEGORIES = {
  web: { label: 'Web', icon: 'fas fa-globe' },
  mobile: { label: 'Mobile', icon: 'fas fa-mobile-screen' },
  desktop: { label: 'Desktop', icon: 'fas fa-desktop' },
  api: { label: 'API', icon: 'fas fa-server' },
  other: { label: 'Altro', icon: 'fas fa-cube' },
};

// Tipo certificazione
export const CERT_TYPES = {
  certification: { label: 'Certificazione', icon: 'fas fa-certificate' },
  education: { label: 'Istruzione', icon: 'fas fa-graduation-cap' },
};

// Tipo esperienza
export const EXPERIENCE_TYPES = {
  'full-time': 'Full-Time',
  'part-time': 'Part-Time',
  freelance: 'Freelance',
  internship: 'Stage',
  contract: 'Contratto',
};

// Sezioni della homepage (per navigazione)
export const SECTIONS = [
  { id: 'hero', label: 'Home' },
  { id: 'about', label: 'Chi sono' },
  { id: 'skills', label: 'Competenze' },
  { id: 'projects', label: 'Progetti' },
  { id: 'experience', label: 'Esperienza' },
  { id: 'certifications', label: 'Certificazioni' },
  { id: 'blog', label: 'Blog' },
  { id: 'contact', label: 'Contatti' },
];
