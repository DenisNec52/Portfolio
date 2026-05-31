/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * UTILS/SEEDDATABASE.JS — Popolazione iniziale del database
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * COSA FA:
 * Script una-tantum che popola MongoDB con i dati di Denis Necula estratti dal CV:
 *   - Utente admin (email/password da .env)
 *   - PersonalInfo (Hero/About)
 *   - Skills (4 categorie: webdev, industrial, digital, languages)
 *   - Experiences (timeline lavorativa)
 *   - Certifications + Education (Epicode, diploma, attestato, scuole)
 *   - Projects (placeholder iniziali)
 *
 * COMPORTAMENTO IDEMPOTENTE:
 * Se trova dati già esistenti, NON li sovrascrive. Esegui questo script più volte
 * senza paura: aggiunge solo ciò che manca. Se vuoi pulire e ricreare tutto
 * da capo, lancia con flag --reset (vedi sotto).
 *
 * COME ESEGUIRE:
 *   - Prima volta dopo deploy:    npm run seed
 *   - Reset completo (DEVASTANTE): npm run seed -- --reset
 *
 * AUTOMATICO AL PRIMO BOOT:
 * server.js chiama anche autoSeed() per garantire ALMENO l'utente admin al
 * primo avvio (così puoi loggarti subito senza dover ricordarti di lanciare
 * lo script). I dati di contenuto invece vengono creati solo via npm run seed.
 */

// dotenv: carica .env nel process.env. Va PRIMA di tutto.
require('dotenv').config();

const mongoose = require('mongoose');
const connectDB = require('../config/db');

// Importiamo tutti i model
const User = require('../models/User');
const PersonalInfo = require('../models/PersonalInfo');
const Skill = require('../models/Skill');
const Experience = require('../models/Experience');
const Certification = require('../models/Certification');
const Project = require('../models/Project');

// ════════════════════════════════════════════════════════════════════════════
// DATI DAL CV — esattamente come definiti in 02-CONTENUTI-CV.md
// ════════════════════════════════════════════════════════════════════════════

const PERSONAL_INFO = {
  fullName: 'Denis Alexandru Necula',
  title: 'Full-Stack Web Developer & Saldatore Specializzato',
  tagline:
    'Costruisco con il ferro e con il codice. Dalla saldatura industriale allo sviluppo web full-stack, porto precisione tecnica in ogni progetto.',
  bio: 'Ho 22 anni, vivo a Moncalieri (TO) e ho un percorso professionale ibrido che unisce mondo industriale e sviluppo software. Come saldatore specializzato opero quotidianamente su impianti destinati a settori farmaceutico, alimentare e petrolifero, con competenze certificate in MIG/MAG, TIG, Elettrodo e Robot di Saldatura. Nel 2024 ho completato il corso di Web Developer presso Epicode, acquisendo competenze full-stack con lo stack MERN (MongoDB, Express, React, Node.js). Sono appassionato di tecnologia, problem solving e automazione industriale — ambiti in cui queste due anime del mio percorso si incontrano naturalmente.',
  location: 'Moncalieri (TO), Italia',
  email: 'denis.necula7@gmail.com',
  phone: '+39 327 398 2495',
  socials: {
    github: '',
    linkedin: '',
    twitter: '',
    instagram: '',
  },
  highlights: [
    '22 anni, bilingue Italiano/Rumeno, inglese B2',
    'Saldatore specializzato certificato (MIG/MAG, TIG, Elettrodo, Robot)',
    'Full-Stack Web Developer diplomato Epicode (2024)',
    'Diploma quinquennale Manutenzione Tecnica (86/100)',
    'Attestato Operatore Meccanico Saldocarpentiere (95/100)',
  ],
};

const SKILLS = [
  // ─── WEBDEV ────────────────────────────────────────────────────────────────
  { name: 'HTML5', category: 'webdev', level: 85, icon: 'fab fa-html5', color: '#E34F26', yearsOfExperience: 1, order: 1 },
  { name: 'CSS3', category: 'webdev', level: 80, icon: 'fab fa-css3-alt', color: '#1572B6', yearsOfExperience: 1, order: 2 },
  { name: 'JavaScript (ES6)', category: 'webdev', level: 80, icon: 'fab fa-js', color: '#F7DF1E', yearsOfExperience: 1, order: 3 },
  { name: 'React', category: 'webdev', level: 75, icon: 'fab fa-react', color: '#61DAFB', yearsOfExperience: 1, order: 4 },
  { name: 'Node.js', category: 'webdev', level: 75, icon: 'fab fa-node-js', color: '#339933', yearsOfExperience: 1, order: 5 },
  { name: 'Express', category: 'webdev', level: 70, icon: 'fas fa-server', color: '#000000', yearsOfExperience: 1, order: 6 },
  { name: 'MongoDB', category: 'webdev', level: 70, icon: 'fas fa-database', color: '#47A248', yearsOfExperience: 1, order: 7 },
  { name: 'Bootstrap', category: 'webdev', level: 80, icon: 'fab fa-bootstrap', color: '#7952B3', yearsOfExperience: 1, order: 8 },
  { name: 'AJAX / REST API', category: 'webdev', level: 75, icon: 'fas fa-exchange-alt', color: '#FF6B6B', yearsOfExperience: 1, order: 9 },
  { name: 'Git', category: 'webdev', level: 70, icon: 'fab fa-git-alt', color: '#F05032', yearsOfExperience: 1, order: 10 },
  { name: 'VS Code', category: 'webdev', level: 85, icon: 'fas fa-code', color: '#007ACC', yearsOfExperience: 1, order: 11 },

  // ─── INDUSTRIAL ────────────────────────────────────────────────────────────
  { name: 'Saldatura Filo Continuo (MIG/MAG)', category: 'industrial', level: 90, icon: 'fas fa-fire', color: '#FF6B35', yearsOfExperience: 3, order: 1 },
  { name: 'Saldatura TIG', category: 'industrial', level: 85, icon: 'fas fa-bolt', color: '#FFA500', yearsOfExperience: 3, order: 2 },
  { name: 'Saldatura ad Elettrodo', category: 'industrial', level: 85, icon: 'fas fa-bolt-lightning', color: '#FF4500', yearsOfExperience: 3, order: 3 },
  { name: 'Robot di Saldatura', category: 'industrial', level: 75, icon: 'fas fa-robot', color: '#6C757D', yearsOfExperience: 1, order: 4 },
  { name: 'Tornio tradizionale', category: 'industrial', level: 70, icon: 'fas fa-cog', color: '#495057', yearsOfExperience: 3, order: 5 },
  { name: 'Fresatrice', category: 'industrial', level: 70, icon: 'fas fa-cogs', color: '#343A40', yearsOfExperience: 3, order: 6 },
  { name: 'Disegno tecnico', category: 'industrial', level: 75, icon: 'fas fa-drafting-compass', color: '#0D6EFD', yearsOfExperience: 3, order: 7 },
  { name: 'Controllo Meccanica Utensile', category: 'industrial', level: 70, icon: 'fas fa-ruler-combined', color: '#6610F2', yearsOfExperience: 3, order: 8 },

  // ─── DIGITAL (DigComp 2.1 self-assessment) ─────────────────────────────────
  { name: 'Alfabetizzazione informatica', category: 'digital', level: 100, icon: 'fas fa-laptop-code', color: '#20C997', order: 1 },
  { name: 'Problem Solving', category: 'digital', level: 100, icon: 'fas fa-lightbulb', color: '#FFC107', order: 2 },
  { name: 'Comunicazione e collaborazione', category: 'digital', level: 83, icon: 'fas fa-users', color: '#0DCAF0', order: 3 },
  { name: 'Creazione contenuti digitali', category: 'digital', level: 83, icon: 'fas fa-photo-video', color: '#D63384', order: 4 },
  { name: 'Sicurezza informatica', category: 'digital', level: 66, icon: 'fas fa-shield-alt', color: '#198754', order: 5 },
  { name: 'Pacchetto Office', category: 'digital', level: 85, icon: 'fas fa-file-word', color: '#2B579A', order: 6 },
  { name: 'Editing Video/Audio (HitFilm)', category: 'digital', level: 70, icon: 'fas fa-film', color: '#E83E8C', order: 7 },

  // ─── LANGUAGES ─────────────────────────────────────────────────────────────
  { name: 'Italiano', category: 'languages', level: 100, icon: 'fas fa-flag', color: '#009246', order: 1 },
  { name: 'Rumeno', category: 'languages', level: 100, icon: 'fas fa-flag', color: '#002B7F', order: 2 },
  { name: 'Inglese', category: 'languages', level: 70, icon: 'fas fa-flag', color: '#C8102E', order: 3 },
];

const EXPERIENCES = [
  {
    role: 'Saldatore di Tubi / Carpentiere',
    company: 'MasterWatt S.r.l.',
    location: 'Pianezza (TO), Italia',
    type: 'full-time',
    startDate: new Date('2025-05-25'),
    endDate: null,
    current: true,
    description:
      'Realizzazione e assemblaggio di riscaldatori elettrici industriali utilizzati in impianti farmaceutici, alimentari e petroliferi, seguendo specifiche tecniche e standard qualitativi elevati.',
    responsibilities: [
      'Saldatura di tubi per riscaldatori industriali',
      'Assemblaggio componenti secondo specifiche tecniche',
      'Controllo qualità e conformità agli standard di settore',
      'Lettura disegni tecnici e procedure di saldatura (WPS)',
    ],
    technologies: ['TIG', 'MIG/MAG', 'Elettrodo', 'Disegno tecnico'],
    order: 1,
  },
  {
    role: 'Saldatore Carpentiere',
    company: 'Armo S.p.A.',
    location: 'None (TO), Italia',
    type: 'full-time',
    startDate: new Date('2023-08-28'),
    endDate: new Date('2025-05-22'),
    current: false,
    description:
      'Assemblaggio di macchinari di medie e grandi dimensioni destinati al sollevamento di pesi oltre i 500 kg.',
    responsibilities: [
      'Saldatura strutturale di macchinari di sollevamento',
      'Assemblaggio componenti pesanti',
      'Verifica dimensionale e di tenuta',
      'Lavoro in team su commesse complesse',
    ],
    technologies: ['MIG/MAG', 'Elettrodo', 'Robot di saldatura', 'Carpenteria pesante'],
    order: 2,
  },
];

const CERTIFICATIONS = [
  {
    title: 'Web Developer — Graduation Certificate',
    issuer: 'Epicode',
    type: 'certification',
    issueDate: new Date('2024-06-17'),
    credentialId: 'WDPT0523IT',
    credentialUrl: 'https://epicode.com',
    skills: ['HTML5', 'CSS3', 'JavaScript', 'ES6', 'React', 'Node.js', 'Express', 'MongoDB', 'Bootstrap', 'AJAX', 'REST API', 'Git', 'DOM', 'VS Code'],
    order: 1,
  },
  {
    title: 'Diploma Quinto Anno — Manutenzione e Assistenza Tecnica',
    issuer: 'I.I.S. Galilei-Ferrari',
    type: 'education',
    issueDate: new Date('2022-07-13'),
    startDate: new Date('2021-09-20'),
    credentialUrl: 'https://www.galileiferrari.it/',
    grade: '86/100',
    eqfLevel: 4,
    location: 'Torino, Italia',
    skills: ['Manutenzione', 'Assistenza tecnica', 'Elettronica', 'Elettrotecnica'],
    order: 2,
  },
  {
    title: 'Attestato di Qualifica — Operatore Meccanico Saldocarpentiere',
    issuer: 'Istituto Edoardo Agnelli — CNOS-FAP Piemonte',
    type: 'education',
    issueDate: new Date('2020-06-21'),
    startDate: new Date('2017-09-16'),
    credentialUrl: 'http://agnelli.cnosfap.net/',
    grade: '95/100',
    eqfLevel: 4,
    location: 'Torino, Italia',
    skills: ['Saldatura Elettrodo', 'Saldatura MIG/MAG', 'Saldatura TIG', 'Disegno tecnico', 'Meccanica utensile'],
    order: 3,
  },
  {
    title: 'Licenza Media',
    issuer: 'Istituto Comprensivo Statale Santa Maria',
    type: 'education',
    issueDate: new Date('2017-06-09'),
    startDate: new Date('2014-09-08'),
    credentialUrl: 'https://www.icsantamaria.edu.it/',
    location: 'Moncalieri (TO), Italia',
    order: 4,
  },
  {
    title: 'Licenza Elementare',
    issuer: 'Scuola Primaria Eugenia Barruero',
    type: 'education',
    issueDate: new Date('2014-06-30'),
    startDate: new Date('2008-09-01'),
    credentialUrl: 'https://www.icsantamaria.edu.it/index.php/i-plessi-primaria#eugenia-barruero',
    location: 'Moncalieri, Italia',
    order: 5,
  },
];

const PROJECTS = [
  {
    title: 'Portfolio Full-Stack Personale',
    shortDescription:
      'Webapp portfolio full-stack MERN con admin panel, analytics integrate, upload immagini Cloudinary e animazioni avanzate.',
    fullDescription:
      "Portfolio personale sviluppato da zero con stack MERN (MongoDB, Express, React, Node.js). Comprende frontend pubblico con animazioni Framer Motion, area admin protetta da JWT, CRUD completo su tutte le entità (progetti, skills, esperienze, certificazioni, blog, messaggi), sistema di analytics interno per tracciare visite ed eventi, integrazione Cloudinary per gestione immagini e predisposizione MailerSend per il contact form. Architettura separata backend/frontend, deployable su Render + Vercel con MongoDB Atlas.",
    technologies: ['React', 'Vite', 'Node.js', 'Express', 'MongoDB', 'Mongoose', 'JWT', 'Bootstrap', 'Framer Motion', 'Cloudinary', 'Font Awesome'],
    category: 'web',
    liveUrl: '',
    repoUrl: '',
    featured: true,
    order: 1,
    status: 'published',
    startDate: new Date('2026-04-01'),
  },
  {
    title: 'Progetto Epicode — Da caricare',
    shortDescription: 'Placeholder — sostituiscilo via admin panel con un progetto reale del corso Epicode.',
    fullDescription:
      "Questo è un segnaposto. Dal pannello admin potrai caricare uno dei progetti sviluppati durante il corso Epicode: descrizione completa, stack usato, screenshot e link a demo/GitHub.",
    technologies: ['React', 'Node.js', 'MongoDB'],
    category: 'web',
    featured: false,
    order: 2,
    status: 'draft',
  },
  {
    title: 'Progetto personale — Da caricare',
    shortDescription: 'Placeholder — sostituiscilo via admin panel con un tuo progetto personale.',
    fullDescription: 'Questo è un segnaposto. Aggiungi qui un progetto personale: side-project, esercitazione, esperimento con nuove tecnologie.',
    technologies: ['JavaScript'],
    category: 'web',
    featured: false,
    order: 3,
    status: 'draft',
  },
];

// ════════════════════════════════════════════════════════════════════════════
// FUNZIONI DI SEEDING
// ════════════════════════════════════════════════════════════════════════════

/**
 * Crea l'utente admin se non esiste.
 *
 * Idempotente: se esiste un User con quell'email, non fa nulla.
 * Le credenziali vengono lette da .env (ADMIN_EMAIL, ADMIN_PASSWORD).
 */
const seedAdminUser = async () => {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME || 'Admin';

  if (!email || !password) {
    console.warn('⚠️  ADMIN_EMAIL o ADMIN_PASSWORD mancanti in .env, skip admin seed.');
    return;
  }

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    console.log(`ℹ️  Admin già esistente (${email}), skip.`);
    return;
  }

  // Il hook pre-save del model si occuperà di hashare la password
  await User.create({ email, password, name, role: 'admin' });
  console.log(`✅ Admin creato: ${email}`);
  console.log('   ⚠️  IMPORTANTE: cambia la password al primo login dal pannello admin!');
};

const seedPersonalInfo = async () => {
  const existing = await PersonalInfo.findOne();
  if (existing) {
    console.log('ℹ️  PersonalInfo già esistente, skip.');
    return;
  }
  await PersonalInfo.create(PERSONAL_INFO);
  console.log('✅ PersonalInfo creata');
};

const seedSkills = async () => {
  const existing = await Skill.countDocuments();
  if (existing > 0) {
    console.log(`ℹ️  Skills già presenti (${existing}), skip.`);
    return;
  }
  await Skill.insertMany(SKILLS);
  console.log(`✅ ${SKILLS.length} skills create`);
};

const seedExperiences = async () => {
  const existing = await Experience.countDocuments();
  if (existing > 0) {
    console.log(`ℹ️  Experiences già presenti (${existing}), skip.`);
    return;
  }
  await Experience.insertMany(EXPERIENCES);
  console.log(`✅ ${EXPERIENCES.length} experiences create`);
};

const seedCertifications = async () => {
  const existing = await Certification.countDocuments();
  if (existing > 0) {
    console.log(`ℹ️  Certifications già presenti (${existing}), skip.`);
    return;
  }
  await Certification.insertMany(CERTIFICATIONS);
  console.log(`✅ ${CERTIFICATIONS.length} certifications create`);
};

const seedProjects = async () => {
  const existing = await Project.countDocuments();
  if (existing > 0) {
    console.log(`ℹ️  Projects già presenti (${existing}), skip.`);
    return;
  }
  // .create() invece di insertMany per attivare i hook (auto-slug)
  for (const project of PROJECTS) {
    await Project.create(project);
  }
  console.log(`✅ ${PROJECTS.length} projects creati`);
};

/**
 * Cancella TUTTO. Usata solo con flag --reset (DEVASTANTE).
 */
const resetAll = async () => {
  console.log('🗑️  RESET: eliminazione di tutti i dati...');
  await Promise.all([
    User.deleteMany(),
    PersonalInfo.deleteMany(),
    Skill.deleteMany(),
    Experience.deleteMany(),
    Certification.deleteMany(),
    Project.deleteMany(),
  ]);
  console.log('✅ Tutto cancellato.');
};

/**
 * Seed completo (chiamato da `npm run seed`).
 */
const runSeed = async () => {
  // Connetti DB
  await connectDB();

  // Se passato --reset, cancella prima
  if (process.argv.includes('--reset')) {
    await resetAll();
  }

  console.log('\n🌱 Inizio seed database...\n');

  await seedAdminUser();
  await seedPersonalInfo();
  await seedSkills();
  await seedExperiences();
  await seedCertifications();
  await seedProjects();

  console.log('\n✅ Seed completato.\n');

  // Chiudi connessione e termina processo (siamo uno script standalone)
  await mongoose.connection.close();
  process.exit(0);
};

/**
 * Auto-seed leggero usato da server.js al boot.
 *
 * Crea SOLO l'utente admin se manca. NON tocca contenuti.
 * Lo scopo è: al primo deploy su Render, anche se dimentichi di lanciare
 * `npm run seed`, puoi comunque loggarti subito.
 *
 * NB: la connessione DB è già aperta (server.js la apre prima).
 */
const autoSeedAdmin = async () => {
  try {
    await seedAdminUser();
  } catch (error) {
    console.error('⚠️  Errore auto-seed admin:', error.message);
  }
};

// ─── ESECUZIONE ──────────────────────────────────────────────────────────────
// Se questo file è lanciato direttamente (`node seedDatabase.js` o `npm run seed`),
// `require.main === module` è true → esegui runSeed().
// Se invece viene importato da server.js, NON eseguire (esportiamo solo autoSeedAdmin).
if (require.main === module) {
  runSeed().catch((err) => {
    console.error('❌ Errore fatale durante seed:', err);
    process.exit(1);
  });
}

module.exports = { autoSeedAdmin };
