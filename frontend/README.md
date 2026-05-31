# Portfolio Frontend

App React del portfolio full-stack di Denis Necula.

Stack: **React 18 · Vite 6 · React Router 6 · Framer Motion · Bootstrap 5 · Axios · Font Awesome**

---

## 📦 Struttura

```
frontend/
├── public/             Asset statici (favicon)
├── src/
│   ├── api/            Client axios + 10 moduli API (uno per risorsa backend)
│   ├── assets/         Immagini, font (vuoto inizialmente)
│   ├── components/
│   │   ├── common/     Riutilizzabili (Navbar, Footer, Loader, ProtectedRoute, ScrollToTop)
│   │   ├── public/     Sezioni del sito pubblico (Fase 3B)
│   │   └── admin/      Componenti dashboard admin (Fase 4)
│   ├── pages/
│   │   ├── public/     HomePage, ProjectDetailPage, BlogPage, NotFoundPage
│   │   └── admin/      LoginPage, DashboardPage, ...
│   ├── context/        AuthContext (stato login globale)
│   ├── hooks/          useAuth, useScrollAnimation, useVisitTracker
│   ├── styles/         variables.css (design system), global.css, animations.css
│   ├── utils/          constants, formatters
│   ├── App.jsx         Router principale
│   └── main.jsx        Entry point
├── .env.example
├── index.html
├── package.json
└── vite.config.js
```

---

## 🚀 Setup locale

### 1. Prerequisiti
- Node.js 20 LTS o superiore
- Backend già avviato (vedi `../backend/README.md`)

### 2. Installa
```bash
cd frontend
npm install
```

### 3. Configura `.env`
```bash
cp .env.example .env
```

Apri `.env` e verifica:
```
VITE_API_URL=http://localhost:5000/api
```

In **produzione** sostituirai con l'URL Render del backend (es. `https://portfolio-api.onrender.com/api`).

### 4. Avvia in sviluppo
```bash
npm run dev
```

Output:
```
  VITE v6.0.7  ready in 234 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: http://192.168.x.x:5173/
```

Apri <http://localhost:5173>.

### 5. Verifica connessione

La HomePage stub mostra una card verde "✅ Connessione backend OK" con i dati personali letti dal database. Se vedi un errore rosso, il backend non è raggiungibile o `VITE_API_URL` è errato.

---

## 🎨 Design system

Tutti i token di stile (colori, font, spacing, radius, shadows, transitions) sono in `src/styles/variables.css` come CSS custom properties.

**Per cambiare il tema**: modifica i valori `--color-*`, `--font-*` ecc. in `:root`.
Tutto il sito si adatta automaticamente.

### Palette
| Variabile | Hex | Uso |
|-----------|-----|-----|
| `--color-primary` | `#6366F1` | CTA, link, brand |
| `--color-accent` | `#06B6D4` | Webdev category |
| `--color-warm` | `#F59E0B` | Industrial category |
| `--color-bg` | `#0A0A0F` | Sfondo pagina |
| `--color-text-primary` | `#F5F5FA` | Testo principale |

### Tipografia
- **Display**: Space Grotesk (headings)
- **Body**: Inter
- **Mono**: JetBrains Mono (codice, eyebrow labels)

Tutto caricato via Google Fonts CDN in `index.html`.

---

## 🛠️ Script disponibili

| Comando | Cosa fa |
|---------|---------|
| `npm run dev` | Dev server con HMR su localhost:5173 |
| `npm run build` | Build produzione → `dist/` |
| `npm run preview` | Preview locale del build di produzione |

---

## 🚢 Deploy su Vercel (gratuito)

### 1. Push su GitHub (se non già fatto)
```bash
cd ..   # root della repo
git add .
git commit -m "Add frontend"
git push
```

### 2. Crea progetto Vercel
1. Vai su <https://vercel.com/new> → registrati con GitHub
2. **Import** la tua repo `portfolio`
3. **Configure Project**:
   - **Framework Preset**: Vite (auto-detect)
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build` (default)
   - **Output Directory**: `dist` (default)

### 3. Variabili ambiente Vercel
In **Environment Variables** aggiungi:
```
VITE_API_URL=https://portfolio-api.onrender.com/api
```
*(usa l'URL del tuo backend Render dopo averlo deployato)*

### 4. Deploy
Vercel builda automaticamente. Dopo ~1 minuto avrai un URL tipo:
`https://denis-portfolio.vercel.app`

### 5. ⚠️ Aggiorna CORS sul backend
Sul backend Render, vai su **Environment** e aggiungi al `CORS_ORIGIN`:
```
CORS_ORIGIN=https://denis-portfolio.vercel.app
```
*(o se ne hai più: separa con virgole, es. `http://localhost:5173,https://denis-portfolio.vercel.app`)*

---

## 🐞 Troubleshooting

| Problema | Soluzione |
|----------|-----------|
| HomePage mostra errore "ERR_NETWORK" | Backend non avviato. Vai in `../backend` e fai `npm run dev` |
| HomePage mostra errore CORS | Backend ha `CORS_ORIGIN` errato. Verifica `.env` backend includa `http://localhost:5173` |
| Font Awesome icone non si vedono | Connessione bloccata al CDN cdnjs.cloudflare.com? Caso raro. |
| Login funziona ma `/admin` redirect in loop | Cookie httpOnly non viene salvato → su frontend axios deve avere `withCredentials: true` (già configurato in `axiosInstance.js`) |
| Build fallisce su Vercel | Verifica che `package.json` non abbia dipendenze mancanti |

---

## 📋 Prossimi passi (build incrementale)

- ✅ **Fase 3A** (corrente): Setup, routing, layout, design system, stub di tutte le pagine
- ⏭️ **Fase 3B**: Sezioni complete della homepage (Hero, About, Skills, Projects, Experience, Certifications, Contact)
- ⏭️ **Fase 3C**: Pagine dettaglio (ProjectDetail, BlogPost) + 404 finale + animazioni avanzate
- ⏭️ **Fase 4**: Admin panel completo (Login, Dashboard, CRUD per ogni risorsa, Analytics, ImageUploader)
