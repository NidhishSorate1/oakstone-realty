# Oakstone Realty — Vercel Deployment Guide

## Project Structure

```
oakstone/
├── index.html          # Main site
├── api/
│   └── contact.js      # Serverless contact form handler (Resend)
├── vercel.json         # Vercel routing config
└── README.md
```

---

## Step 1 — Set Up Resend (Free Email API)

1. Go to [resend.com](https://resend.com) and create a free account
2. In the Resend dashboard → **API Keys** → click **Create API Key**
3. Copy the key (you'll only see it once)
4. *(Optional but recommended)* Add and verify your domain under **Domains** so emails come from `hello@yourdomain.com` instead of `onboarding@resend.dev`

---

## Step 2 — Deploy to Vercel

### Option A: GitHub (recommended)

1. Push this folder to a GitHub repo:
   ```bash
   git init
   git add .
   git commit -m "Initial Oakstone site"
   gh repo create oakstone-realty --public --push
   ```
2. Go to [vercel.com](https://vercel.com) → **Add New Project** → import your repo
3. Framework preset: **Other** (no framework needed)
4. Click **Deploy**

### Option B: Vercel CLI

```bash
npm install -g vercel
cd oakstone/
vercel
```

Follow the prompts — it auto-detects the project.

---

## Step 3 — Add Environment Variables in Vercel

In your Vercel project → **Settings** → **Environment Variables**, add:

| Name | Value |
|------|-------|
| `RESEND_API_KEY` | `re_xxxxxxxxxxxxxxxx` (your Resend key) |
| `TO_EMAIL` | `hello@yourdomain.com` (where leads go) |

Then redeploy: **Deployments** → **Redeploy** (or push a new commit).

---

## Step 4 — Update Your Sender Email (after domain verification)

Once your domain is verified in Resend, open `api/contact.js` and change:

```js
// Before
from: 'Oakstone Realty <onboarding@resend.dev>',

// After
from: 'Oakstone Realty <hello@yourdomain.com>',
```

---

## How the Contact Form Works

- User submits the form → JavaScript `fetch`es `POST /api/contact`
- `api/contact.js` (Vercel serverless function) validates the fields
- Sends a branded HTML email via Resend to your `TO_EMAIL`
- The reply-to is set to the visitor's email so you can reply directly
- Success/error message shown inline — no page reload

---

## Local Development

```bash
npm install -g vercel
cd oakstone/
vercel dev
```

Set env vars locally in a `.env` file:
```
RESEND_API_KEY=re_your_key_here
TO_EMAIL=you@example.com
```

Vercel Dev will run the serverless function at `http://localhost:3000/api/contact`.
