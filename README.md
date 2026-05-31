# Portfolio Full-Stack — Denis Necula

Webapp portfolio personale full-stack (MERN) con admin panel, analytics integrate, blog, contact form e gestione contenuti completa.

**Stack**: Node.js 20 · Express 4 · MongoDB · Mongoose 8 · React 18 · Vite 6 · Framer Motion · Bootstrap 5 · Cloudinary · MailerSend

---

## 📋 Indice

- [Struttura del repository](#-struttura-del-repository)
- [Funzionalità](#-funzionalità)
- [Setup locale (passo passo)](#-setup-locale-passo-passo)
- [Deploy in produzione](#-deploy-in-produzione)
- [Stack tecnologico](#-stack-tecnologico)
- [Roadmap](#-roadmap)

---

## 📁 Struttura del repository

```
portfolio/
├── backend/                        API REST in Node.js + Express
│   ├── src/
│   │   ├── config/                 DB, Cloudinary, MailerSend
│   │   ├── models/                 9 schemi Mongoose
│   │   ├── middleware/             auth, validate, upload, errorHandler, rate limit
│   │   ├── controllers/            10 controller (uno per risorsa)
│   │   ├── routes/                 10 route REST
│   │   ├── services/               Wrapper Cloudinary e email
│   │   ├── utils/                  helpers (asyncHandler, JWT, hash, seed)
│   │   ├── app.js                  Setup Express
│   │   └── server.js               Entry point
│   ├── .env.example
│   ├── package.json
│   └── README.md                   Setup dettagliato del backend
│
├── frontend/                       App React in Vite
│   ├── public/                     Asset statici (favicon)
│   ├── src/
│   │   ├── api/                    Client axios + 10 moduli API
│   │   ├── components/
│   │   │   ├── common/             Navbar, Footer, Loader, ProtectedRoute, AnimatedSection
│   │   │   ├── public/             Sezioni homepage + ProjectCard + BlogCard + ContactForm
│   │   │   └── admin/              AdminLayout, DataTable, Modal, ImageUploader, AdminFormArrayField
│   │   ├── pages/
│   │   │   ├── public/             HomePage, ProjectDetail, BlogList, BlogPost, NotFound
│   │   │   └── admin/              Login, Dashboard, 7 CRUD pages, Analytics
│   │   ├── context/                AuthContext (JWT + cookie httpOnly)
│   │   ├── hooks/                  useAuth, useAdminCrud, useScrollAnimation, useVisitTracker
│   │   ├── styles/                 variables.css (design system), global.css, animations.css, admin-forms.css
│   │   ├── utils/                  constants, formatters
│   │   ├── App.jsx                 Router (lazy loading + AnimatePresence)
│   │   └── main.jsx                Entry point
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── README.md                   Setup dettagliato del frontend
│
└── README.md                       Questo file
```

---

## ✨ Funzionalità

### Sito pubblico

- **Homepage** single-page con 8 sezioni animate (Hero, About, Skills, Projects, Experience, Certifications, Blog, Contact)
- **Hero** con effetto parallax (orbs sfocati che si muovono al scroll)
- **About** con bio, stats counter animati, "duality cards" che mostrano il profilo ibrido (codice + ferro)
- **Skills** in 4 categorie (Web Dev, Industriale, Digitali, Lingue) con barre di livello animate
- **Projects** con filtro per categoria e griglia responsive
- **Experience** come timeline verticale alternata (sx/dx) con badge "in corso" pulsante
- **Certifications** con tabs (cert/education) e lightbox per visualizzare il certificato in grande
- **Blog list** con anteprima ultimi articoli
- **Contact form** con validazione react-hook-form + invio reale al backend

### Pagine dedicate

- **Project Detail** con cover, gallery cliccabile (lightbox + frecce + tasti freccia), descrizione lunga, sidebar sticky con meta info, "altri progetti"
- **Blog list page** con paginazione, filtri tag dinamici
- **Blog post** con markdown rendering, reading progress bar, condivisione (Web Share API + clipboard fallback)
- **404** personalizzato con terminale finto e CTA multipli

### Admin panel (protetto da JWT)

- **Dashboard** con saluto orario, 4 stat cards (visite oggi/7gg, messaggi non letti, progetti totali), quick actions, ultimi messaggi e progetti
- **CRUD completi** per tutte le risorse:
  - Personal info (form complesso con immagini, CV, social, highlights)
  - Projects (con cover image, gallery, link demo/repo, status, featured)
  - Skills (con icon Font Awesome picker, color, level slider)
  - Experiences (timeline lavorativa con periodi, responsabilità, tecnologie)
  - Certifications (cert + education con immagine certificato, EQF level, voto)
  - Blog (editor markdown, tags, status draft/published)
- **Messages** read-only: lista contact submissions con toggle letto/risposto
- **Analytics** con 4 stat cards + line chart timeseries 30gg + bar charts top pages/devices/browsers + lista referrer + tabella eventi (pageview/click/download/form_submit)
- **ImageUploader** con drag&drop, validazione tipo/peso, progress bar, auto-cleanup orfani Cloudinary
- **DataTable** generico con search, conferma delete a 2-step, responsive (cards mobile / tabella desktop)

### Sistema visitor tracking

- Pageview automatici a ogni cambio rotta
- Eventi custom (click su CV, link social, contact form, ecc.)
- IP **hashati con SHA-256** (privacy GDPR-friendly)
- Auto-cancellazione dati dopo **365 giorni** (TTL index Mongo)
- Skip automatico delle visite admin

---

## 🚀 Setup locale (passo passo)

### Prerequisiti

- **Node.js 20 LTS** o superiore: <https://nodejs.org>
- **Git**: <https://git-scm.com>
- 3 account gratuiti (li creerai durante il setup):
  - **MongoDB Atlas** (database cloud)
  - **Cloudinary** (storage immagini)
  - **MailerSend** (opzionale, per email del contact form)

### 1. Clona la repository

```bash
git clone https://github.com/TUO-USER/portfolio.git
cd portfolio
```

### 2. Setup backend

```bash
cd backend
npm install
cp .env.example .env
```

Apri `.env` e compila almeno:
- `MONGO_URI` (da MongoDB Atlas)
- `JWT_SECRET` (genera con: `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"`)
- `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME`
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`

> **Setup dettagliato di MongoDB/Cloudinary**: vedi [`backend/README.md`](backend/README.md).

Popola il database con i dati iniziali:

```bash
npm run seed
```

Avvia il server:

```bash
npm run dev
```

Backend disponibile su <http://localhost:5000>. Verifica: <http://localhost:5000/api/health> deve rispondere `{ "status": "ok" }`.

### 3. Setup frontend

In un'altra finestra terminale:

```bash
cd frontend
npm install
cp .env.example .env
```

Il default `VITE_API_URL=http://localhost:5000/api` è ok per lo sviluppo locale.

```bash
npm run dev
```

Frontend disponibile su <http://localhost:5173>.

### 4. Accedi all'admin

1. Apri <http://localhost:5173/admin/login>
2. Usa le credenziali del `.env` backend (`ADMIN_EMAIL` + `ADMIN_PASSWORD`)
3. Sei dentro: dashboard, gestione progetti, blog, ecc.

⚠️ **Importante**: cambia la password default al primo login (in basso nel form di gestione personali, o creando una password robusta nel `.env`).

---

## 🌐 Deploy in produzione

Architettura consigliata (gratuita o quasi):

```
┌──────────────┐   HTTPS    ┌──────────────┐   HTTPS   ┌──────────────┐
│   Vercel     │  ────────▶ │   Render     │  ───────▶ │ MongoDB Atlas│
│  (frontend)  │            │  (backend)   │           │  (database)  │
└──────────────┘            └──────────────┘           └──────────────┘
                                  │
                                  │ HTTPS
                                  ▼
                          ┌──────────────┐
                          │  Cloudinary  │  (immagini, PDF)
                          └──────────────┘
```

### Backend → Render

1. Push del repo su GitHub
2. <https://render.com> → New + → Web Service → connetti il repo
3. Configurazione:
   - **Root Directory**: `backend`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Region**: Frankfurt
4. Variabili ambiente: copia tutto dal `.env` locale, ma:
   - `NODE_ENV=production`
   - `CORS_ORIGIN` lo aggiornerai dopo aver deployato il frontend (es. `https://denis-portfolio.vercel.app`)

> Free tier Render: spin-down dopo 15min di inattività. Prima richiesta lenta (~30s).

### Frontend → Vercel

1. <https://vercel.com/new> → importa il repo
2. **Framework Preset**: Vite (auto-detect)
3. **Root Directory**: `frontend`
4. Variabile ambiente: `VITE_API_URL=https://portfolio-api.onrender.com/api` (l'URL Render del backend)
5. Deploy

### Aggiornare CORS

Torna su Render → Environment → aggiorna `CORS_ORIGIN` con l'URL Vercel:
```
CORS_ORIGIN=http://localhost:5173,https://denis-portfolio.vercel.app
```
*(più origin separate da virgole, così funziona sia in dev che in prod)*

> Setup approfondito (DNS, dominio custom, ecc.) in [`backend/README.md`](backend/README.md) e [`frontend/README.md`](frontend/README.md).

---

## 🔧 Stack tecnologico

### Backend

| Tecnologia | Versione | Ruolo |
|------------|----------|-------|
| Node.js | 20 LTS | Runtime |
| Express | 4.x | Framework HTTP |
| Mongoose | 8.x | ODM per MongoDB |
| bcryptjs | 2.x | Hash password |
| jsonwebtoken | 9.x | JWT auth |
| cookie-parser | 1.x | Lettura cookie |
| helmet | 8.x | Security headers |
| cors | 2.x | CORS policy |
| express-rate-limit | 7.x | Rate limiting |
| express-validator | 7.x | Validazione input |
| express-mongo-sanitize | 2.x | Anti NoSQL injection |
| compression | 1.x | gzip response |
| morgan | 1.x | Request logging |
| multer | 2.x | Upload multipart |
| cloudinary | 2.x | Storage immagini |
| multer-storage-cloudinary | 4.x | Bridge Multer+Cloudinary |
| ua-parser-js | 1.x | Parsing user agent (analytics) |
| mailersend | 2.x | Email transactional |

### Frontend

| Tecnologia | Versione | Ruolo |
|------------|----------|-------|
| React | 18.x | UI library |
| Vite | 6.x | Build tool + dev server |
| react-router-dom | 6.x | Routing client-side |
| axios | 1.x | HTTP client |
| framer-motion | 11.x | Animazioni |
| react-hook-form | 7.x | Gestione form |
| react-markdown | 9.x | Render markdown blog |
| chart.js + react-chartjs-2 | 4.x / 5.x | Grafici analytics |
| bootstrap | 5.x | Grid system + utility |
| Font Awesome | 6.x (CDN) | Icone |

---

## 🛡️ Sicurezza implementata

- Password hashate con **bcrypt** (12 rounds)
- JWT in **cookie httpOnly** + **sameSite=none/secure** in prod (immune a XSS)
- **Rate limiting**: 100/15min globale, 5/15min su login (anti brute-force)
- **Helmet** con CSP per security headers HTTP
- **CORS** whitelist (solo origin autorizzati)
- **express-mongo-sanitize**: rimuove operatori `$` e `.` dai body
- **express-validator**: validazione strict di tutti gli input
- **IP hashati SHA-256** in analytics (privacy GDPR)
- **`.env`** in `.gitignore` (mai commit di credenziali)
- **Trust proxy = 1** per IP corretto su Render

---

## 📊 Performance

Build di produzione (frontend):

| Bundle | Dimensione | Gzipped |
|--------|------------|---------|
| Initial homepage | ~135 KB | ~32 KB |
| HomePage chunk | 32 KB | 8 KB |
| BlogPostPage chunk (con markdown) | 5 KB | 2 KB |
| Admin chunks (lazy) | 7-11 KB ciascuno | 2-3 KB |
| Chart.js (solo per /admin/analytics) | 175 KB | 61 KB |

- **Code splitting** automatico via React.lazy + Vite
- **Tree shaking** aggressivo
- **Compression** gzip/brotli a livello backend

---

## 📋 Roadmap

### ✅ Implementato (v1.0)

- [x] Backend completo con 9 modelli, 10 controller, 50+ endpoint REST
- [x] Frontend pubblico con 8 sezioni homepage + 4 pagine dettaglio
- [x] Admin panel con 7 CRUD completi + dashboard + analytics
- [x] Sistema autenticazione JWT con cookie httpOnly
- [x] Upload immagini Cloudinary con drag & drop
- [x] Visitor tracking con privacy GDPR
- [x] Analytics dashboard con Chart.js
- [x] Markdown blog con react-markdown
- [x] Contact form con MailerSend (opzionale)
- [x] Build pronto per deploy Render + Vercel

### 🔮 Possibili migliorie future

- [ ] Newsletter integration (con MailerSend)
- [ ] Commenti sul blog (col system di moderazione)
- [ ] Internazionalizzazione (i18n) per inglese/rumeno
- [ ] PWA: installabile + offline-first
- [ ] Sitemap.xml e robots.txt automatici
- [ ] Schema.org structured data per SEO
- [ ] RSS feed del blog
- [ ] Search globale nei progetti/blog
- [ ] Integrazione GitHub API per mostrare commit live

---

## 📜 Licenza

Codice rilasciato per uso personale. Sentitevi liberi di prenderlo come riferimento per il vostro portfolio, ma non clonatelo brutalmente — fatelo vostro.

---

## 👤 Autore

**Denis Alexandru Necula**
Full-Stack Web Developer & Saldatore Specializzato
Moncalieri (TO), Italia

---

> Per dubbi tecnici sul setup, leggi prima [`backend/README.md`](backend/README.md) e [`frontend/README.md`](frontend/README.md). Sono molto più dettagliati sulle parti specifiche.
