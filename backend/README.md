# Portfolio Backend

API REST per il portfolio full-stack di Denis Necula.

Stack: **Node.js 20 LTS · Express 4 · MongoDB · Mongoose · JWT · Cloudinary · MailerSend**

---

## 📦 Struttura

```
backend/
├── src/
│   ├── config/         Connessione DB + setup servizi esterni (Cloudinary, MailerSend)
│   ├── models/         9 schemi Mongoose
│   ├── middleware/     auth, rate limit, validate, tracker, upload, errorHandler
│   ├── controllers/    Logica business (uno per risorsa)
│   ├── routes/         Definizione endpoint REST
│   ├── services/       Wrapper Cloudinary (delete) e MailerSend (email)
│   ├── utils/          asyncHandler, generateToken, hashHelper, seedDatabase
│   ├── app.js          Setup Express
│   └── server.js       Entry point (avvia listener)
├── .env.example        Template variabili ambiente
├── .gitignore
├── package.json
└── README.md
```

---

## 🚀 Setup locale (passo passo)

### 1. Prerequisiti

- **Node.js 20 LTS** o superiore: <https://nodejs.org>
- **Git**: <https://git-scm.com>
- **Editor**: VS Code consigliato

Verifica:
```bash
node --version    # deve essere v20.x.x o superiore
npm --version
```

### 2. Clona la repository

```bash
git clone <url-repo>
cd portfolio/backend
```

### 3. Installa le dipendenze

```bash
npm install
```
Scarica tutte le librerie elencate in `package.json` nella cartella `node_modules/`.

### 4. Crea i tre account cloud (gratuiti)

#### a) MongoDB Atlas (database)
1. Vai su <https://cloud.mongodb.com> → registrati (Google sign-in più rapido)
2. **Build a Cluster** → Free tier (M0) → regione **Frankfurt** (vicino all'Italia)
3. **Database Access** → Add New Database User: username + password robusta
4. **Network Access** → Add IP Address → **Allow access from anywhere** (0.0.0.0/0)
   *(necessario perché Render userà IP dinamici)*
5. Tornato al cluster: **Connect** → **Drivers** → copia la connection string
   Formato: `mongodb+srv://USER:PASS@cluster0.xxxxx.mongodb.net/portfolio?retryWrites=true&w=majority`
   ⚠️ Sostituisci `<password>` con la password vera

#### b) Cloudinary (immagini)
1. Vai su <https://cloudinary.com/users/register_free> → registrati gratis
2. Dashboard principale → sezione **API Keys** (di solito in alto):
   - `Cloud Name`
   - `API Key`
   - `API Secret`

#### c) MailerSend (email — OPZIONALE, attivabile dopo)
1. <https://mailersend.com> → registrati
2. **Email** → **Domains** → aggiungi un dominio (richiede config DNS) **o** usa il "Trial domain" preconfigurato
3. **Email** → **API Tokens** → "Create new token" con permessi **Full access**
4. Copia il token (formato: `mlsn.xxxxxxx`)

### 5. Configura le variabili ambiente

Copia il template:
```bash
cp .env.example .env
```

Apri `.env` e compila:

```env
NODE_ENV=development
PORT=5000

# Connection string da MongoDB Atlas
MONGO_URI=mongodb+srv://USER:PASS@cluster0.xxxxx.mongodb.net/portfolio?retryWrites=true&w=majority

# JWT secret: generala con il comando sotto
JWT_SECRET=...
JWT_EXPIRES_IN=7d

# Admin iniziale (cambierai la password dal pannello)
ADMIN_EMAIL=denis.necula7@gmail.com
ADMIN_PASSWORD=CambiaSubitoPassword123!
ADMIN_NAME=Denis Alexandru Necula

# CORS: in dev, l'URL del frontend Vite (default 5173)
CORS_ORIGIN=http://localhost:5173

# Cloudinary
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
CLOUDINARY_FOLDER=portfolio

# MailerSend (lascia disabilitato per ora)
MAIL_ENABLED=false
MAILERSEND_API_KEY=
MAIL_FROM_EMAIL=noreply@example.com
MAIL_FROM_NAME=Portfolio Denis Necula
MAIL_TO_EMAIL=denis.necula7@gmail.com

# Rate limiting (default ok)
RATE_LIMIT_WINDOW_MINUTES=15
RATE_LIMIT_MAX_REQUESTS=100
LOGIN_RATE_LIMIT_MAX=5

COOKIE_DOMAIN=
```

**Genera un JWT_SECRET sicuro:**
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```
Copia l'output (128 caratteri esadecimali) come valore di `JWT_SECRET`.

### 6. Popola il database (seed)

```bash
npm run seed
```

Output atteso:
```
✅ MongoDB connesso: cluster0-shard-00-00.xxxxx.mongodb.net

🌱 Inizio seed database...

✅ Admin creato: denis.necula7@gmail.com
   ⚠️  IMPORTANTE: cambia la password al primo login dal pannello admin!
✅ PersonalInfo creata
✅ 29 skills create
✅ 2 experiences create
✅ 5 certifications create
✅ 3 projects creati

✅ Seed completato.
```

> Per ricaricare tutto da zero: `npm run seed -- --reset` (cancella e ricrea)

### 7. Avvia il server

**Modalità sviluppo (auto-reload):**
```bash
npm run dev
```

**Modalità produzione:**
```bash
npm start
```

Output:
```
═══════════════════════════════════════════════
🚀 Backend in ascolto sulla porta 5000
   Ambiente: development
   URL locale: http://localhost:5000
═══════════════════════════════════════════════
```

### 8. Verifica funzionamento

Apri il browser su <http://localhost:5000> → dovresti vedere:
```json
{
  "success": true,
  "message": "Portfolio API — servizio attivo",
  "version": "1.0.0",
  "timestamp": "2026-04-25T..."
}
```

Prova le rotte pubbliche:
- <http://localhost:5000/api/personal-info>
- <http://localhost:5000/api/skills>
- <http://localhost:5000/api/projects>
- <http://localhost:5000/api/experiences>
- <http://localhost:5000/api/certifications>

Tutte dovrebbero restituire JSON con i tuoi dati seedati.

---

## 🌐 Endpoint disponibili

| Metodo | Path | Auth | Descrizione |
|--------|------|------|-------------|
| GET | `/` | – | Healthcheck root |
| GET | `/api/health` | – | Healthcheck con uptime |
| **AUTH** | | | |
| POST | `/api/auth/login` | Public | Login admin |
| POST | `/api/auth/logout` | Admin | Logout |
| GET | `/api/auth/me` | Admin | Sessione corrente |
| PUT | `/api/auth/password` | Admin | Cambio password |
| **PERSONAL INFO** | | | |
| GET | `/api/personal-info` | Public | Dati hero/about |
| PUT | `/api/personal-info` | Admin | Modifica |
| **PROJECTS** | | | |
| GET | `/api/projects` | Public | Lista (solo published) |
| GET | `/api/projects/:slug` | Public | Dettaglio per slug |
| GET | `/api/projects/admin/all` | Admin | Lista completa (anche draft) |
| GET | `/api/projects/admin/:id` | Admin | Dettaglio per ID |
| POST | `/api/projects` | Admin | Crea |
| PUT | `/api/projects/:id` | Admin | Aggiorna |
| DELETE | `/api/projects/:id` | Admin | Elimina |
| **SKILLS / EXPERIENCES / CERTIFICATIONS** | | | Stesso pattern (GET pubblico, CRUD admin) |
| **BLOG** | | | |
| GET | `/api/blog` | Public | Lista paginata |
| GET | `/api/blog/:slug` | Public | Dettaglio + view counter |
| GET | `/api/blog/admin/all` | Admin | Tutti |
| POST/PUT/DELETE | `/api/blog/...` | Admin | CRUD |
| **CONTACT** | | | |
| POST | `/api/contact` | Public | Submit form (rate-limited 5/h) |
| GET | `/api/contact` | Admin | Lista messaggi |
| PATCH | `/api/contact/:id/read` | Admin | Toggle letto |
| PATCH | `/api/contact/:id/replied` | Admin | Toggle risposto |
| DELETE | `/api/contact/:id` | Admin | Elimina |
| **UPLOAD** | | | |
| POST | `/api/upload/image` | Admin | Upload (multipart, campo "image") |
| DELETE | `/api/upload/image/:publicId(*)` | Admin | Elimina da Cloudinary |
| **ANALYTICS** | | | |
| POST | `/api/analytics/track` | Public | Registra evento |
| GET | `/api/analytics/summary` | Admin | Stats dashboard |
| GET | `/api/analytics/timeseries` | Admin | Visite per giorno |

---

## 🚢 Deploy su Render (gratuito)

### 1. Push su GitHub

```bash
cd ..              # vai nella root della repo (sopra backend/)
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/TUOUSER/portfolio.git
git push -u origin main
```

### 2. Crea il servizio su Render

1. Vai su <https://render.com> → registrati con GitHub
2. **New +** → **Web Service**
3. Connetti la tua repository `portfolio`
4. Configurazione:
   - **Name**: `portfolio-api`
   - **Region**: Frankfurt (o più vicino)
   - **Branch**: `main`
   - **Root Directory**: `backend`
   - **Runtime**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Instance Type**: Free

### 3. Variabili ambiente su Render

In **Environment** copia tutte le variabili dal tuo `.env`, **importante:**

- `NODE_ENV` = `production`
- `MONGO_URI` = stessa di Atlas
- `JWT_SECRET` = la stringa generata (NON la stessa di dev se vuoi separare)
- `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `ADMIN_NAME`
- `CORS_ORIGIN` = URL del frontend Vercel (lo avrai dopo aver deployato il frontend, es. `https://denis-portfolio.vercel.app`)
- `CLOUDINARY_*`
- Le altre

### 4. Deploy

Render builda automaticamente. Dopo ~3 minuti avrai un URL tipo:
`https://portfolio-api.onrender.com`

Verifica: <https://portfolio-api.onrender.com> → JSON di healthcheck.

### 5. Note importanti su Render Free

- **Spin-down dopo 15min di inattività**: la prima request dopo l'idle può impiegare ~30s. Soluzione: aggiornare a piano paid ($7/mese) o usare un servizio di "ping" che chiama /api/health ogni 14min.
- **750 ore/mese** gratuite per servizio: sufficienti per uso personale.

---

## 🧪 Test rapido con curl

```bash
# Healthcheck
curl http://localhost:5000

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"denis.necula7@gmail.com","password":"CambiaSubitoPassword123!"}' \
  -c cookies.txt

# Lista progetti pubblici
curl http://localhost:5000/api/projects

# Endpoint admin (con cookie del login)
curl http://localhost:5000/api/auth/me -b cookies.txt
```

---

## 🛠️ Script disponibili

| Comando | Cosa fa |
|---------|---------|
| `npm start` | Avvio produzione |
| `npm run dev` | Sviluppo con auto-reload (nodemon) |
| `npm run seed` | Popola DB con dati iniziali |
| `npm run seed -- --reset` | Cancella tutto e ripopola |

---

## 🔐 Sicurezza implementata

- Password hashate con **bcrypt** (12 rounds)
- JWT in **cookie httpOnly** (immune a XSS)
- **Rate limiting**: 100/15min globale, 5/15min su login
- **Helmet**: security headers HTTP
- **CORS** whitelist
- **express-mongo-sanitize**: anti NoSQL injection
- **express-validator**: validazione input
- IP **hashati SHA-256** in analytics (privacy)
- **`.env`** in `.gitignore`

---

## 🐞 Troubleshooting

| Problema | Soluzione |
|----------|-----------|
| `MONGO_URI non definita in .env` | Verifica che `.env` esista e che la variabile sia compilata |
| `MongooseServerSelectionError` | Atlas: Network Access non include 0.0.0.0/0 oppure password sbagliata in MONGO_URI |
| CORS error nel frontend | Aggiungi l'URL del frontend a `CORS_ORIGIN` (più origin separate da virgola) |
| `Errore connessione Cloudinary` | Verifica le 3 variabili `CLOUDINARY_*` |
| Login funziona ma `/me` ritorna 401 | Sul frontend, axios deve avere `withCredentials: true` |
| Su Render risposta lenta dopo idle | Free tier: spin-up richiede ~30s. Vedi sezione "Note Render" |

---

## 📝 Prossimi passi

Dopo che il backend è up:
1. Vai sul frontend (cartella `../frontend`)
2. Segui il README del frontend per setup
3. Verifica end-to-end: il frontend deve poter consultare le API e fare login
