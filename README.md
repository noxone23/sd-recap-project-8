# Flashcards

Full-Stack-Flashcard-App mit GitHub-Login. Jeder Nutzer verwaltet seine eigenen Karten.

Zwei getrennte Projekte: `backend/` (Express, TypeScript, MongoDB, Better Auth) und `frontend/` (React, Vite, TypeScript, SWR).

## Einrichtung

```bash
cd backend && npm install
cp .env.example .env   # Werte eintragen
cd ../frontend && npm install
```

## Starten

Zwei Terminals:

```bash
# Terminal 1: Backend (Port 3001)
cd backend
npm run dev

# Terminal 2: Frontend (Port 5173)
cd frontend
npm run dev
```

Die Seite läuft unter http://localhost:5173. Vite leitet `/api` an das Backend auf Port 3001 weiter.

## Tests

```bash
cd backend && npm test
cd frontend && npm test
```
