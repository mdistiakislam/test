# Rajshahi Court College — Institute Website

Dynamic website for Rajshahi Court College (Rajpara, Rajshahi) with a
full admin dashboard. Built with React 19 + Vite + Tailwind CSS 4 and
Firebase Firestore as the backend.

## Run locally

```bash
npm install --legacy-peer-deps
npm run dev        # http://localhost:3000
npm run build      # production build -> dist/
```

`npm install` needs `--legacy-peer-deps` (also set in `.npmrc`) because
of a peer-dependency conflict between Vite 8 and the Tailwind/React
plugins. Vercel uses the same setting via `vercel.json`.

## Deploy (Vercel)

Connect this repo in Vercel. Framework: **Vite**, build command
`npm run build`, output directory `dist`. No environment variables are
required — the Firebase config is bundled in
`firebase-applet-config.json`.

## Project structure

```
index.html                  # Entry HTML (/src/main.tsx)
vite.config.ts              # Vite + Tailwind config
package.json
vercel.json                 # Vercel build settings
firestore.rules             # Firestore security rules
firebase-applet-config.json # Firebase project config
src/
  App.tsx                   # Homepage, routing, admin wiring
  main.tsx                  # React entry point
  index.css
  admin/AdminDashboard.tsx  # Master admin dashboard (login + all tabs)
  components/               # Header, NoticeBoard, FeatureGrid, Sidebar, ...
  data/                     # Default college data + default pages
  firebase/                 # Firebase config + Firestore services
  types/index.ts            # Shared types (UserRole, permissions, ...)
public/
  assets/                   # Static images
```

## Master login (RBAC)

See [MASTER_LOGIN.md](MASTER_LOGIN.md).

- **Email:** `dev@mail.com` (username `dev`)
- **Password:** `dev@1234`
- **Role:** Super Admin — all 11 permissions (Full Access)

Click **কলেজ লগইন** on the site, log in, then open the
**রোল পারমিশন ও ইউজার লক** tab to see and manage all users.
The old master still works: `admin` / `admin123`.

Change `dev@1234` to a strong password before production use —
passwords in this project are stored in plain text in the Firestore
`user_roles` collection, following the existing design.
