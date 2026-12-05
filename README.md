# QuickReach

Marketing website for QuickReach, a digital agency offering website development, brand marketing and AI chatbot integration.

## Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS
- **Backend**: Express and Nodemailer, a single endpoint that emails contact-form submissions

## Structure

| Path | Contents |
|---|---|
| `app/` | Pages and sections: Hero, Services, About, Why Us, Portfolio, Team, Contact, ChatBot |
| `backend/` | Express server exposing `POST /send-email` |

## Run locally

Requires Node.js 18.17 or newer.

Frontend:

```bash
npm install
npm run dev
```

The site runs at http://localhost:3000.

Production build:

```bash
npm run build
npm start
```

Backend (needed for the contact form), in a second terminal:

```bash
cd backend
npm install
cp .env.example .env   # then fill in EMAIL_USER and EMAIL_PASS
node server.js
```

The server runs at http://localhost:5001 (set `PORT` to change it; 5000 is avoided because macOS reserves it for the AirPlay Receiver). `EMAIL_PASS` must be a Gmail app password, not your account password.

`POST /send-email` expects JSON `{ "name", "email", "message" }`. It responds with 400 when a field is missing or invalid, 503 when `EMAIL_USER` / `EMAIL_PASS` are not set, and 500 when Gmail rejects the send.

The contact form posts to `http://localhost:5001` by default. To point it at a backend running elsewhere, copy `.env.example` (in the project root) to `.env.local` and set `NEXT_PUBLIC_CONTACT_API_URL`, then restart (the value is read at build time for production builds).
