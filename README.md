
# MediBook

A healthcare appointment booking platform built with the MERN stack. Patients can find doctors, book appointments, and get basic health guidance. Doctors can register and manage their schedule. Admins review doctor applications before they go live.

---

## What's inside

Three separate apps in one repo:

- **Frontend** — patient-facing website
- **Admin** — internal dashboard for managing doctors and appointments
- **Backend** — REST API connecting everything

---

## Features

**For Patients**
- Create an account and fill out a health profile during onboarding
- Medical history is saved — blood group, allergies, chronic conditions, medications, emergency contact
- AI health chat — describe symptoms, get guidance on which specialist to see
- Voice input on the chat — speak instead of type (works in Chrome)
- Smart doctor matching — based on symptoms and your health profile
- Book, view and cancel appointments

**For Doctors**
- Self-registration with license number and hospital details
- Applications go to admin for review before the account goes live
- Personal dashboard with earnings, appointments, and patient count
- Mark appointments as complete or cancel them
- Toggle availability on/off

**For Admin**
- Full dashboard with doctor, patient and appointment counts
- Review pending doctor applications with approve/reject (with reason)
- Add doctors directly (auto-approved)
- Manage all appointments

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React, Tailwind CSS, React Router, Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB (Mongoose) |
| File uploads | Cloudinary |
| Auth | JWT |
| Deployment | Vercel |

---

## Project structure

```
medibook_deploy/
├── backend/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── config/
│   └── server.js
├── frontend/
│   └── src/
│       ├── pages/
│       ├── components/
│       └── context/
└── admin/
    └── src/
        └── pages/
```

---

## Getting started locally

**1. Clone or download the project**

**2. Set up backend environment**

Create `backend/.env`:
```
PORT=4000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=any_random_secret_string
ADMIN_EMAIL=your_admin_email
ADMIN_PASSWORD=your_admin_password
CLOUDINARY_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_SECRET_KEY=your_cloudinary_secret
```

**3. Set up frontend environment**

Create `frontend/.env`:
```
VITE_BACKEND_URL=http://localhost:4000
```

Create `admin/.env`:
```
VITE_BACKEND_URL=http://localhost:4000
```

**4. Install and run**

Open three terminals:

```bash
# Terminal 1
cd backend && npm install && npm run server

# Terminal 2
cd frontend && npm install && npm run dev

# Terminal 3
cd admin && npm install && npm run dev
```

Frontend runs on `http://localhost:5173`
Admin runs on `http://localhost:5174`
Backend runs on `http://localhost:4000`

---

## Deploying to Vercel

Install Vercel CLI:
```bash
npm install -g vercel
vercel login
```

Deploy each app separately:
```bash
cd backend && vercel --prod
cd frontend && vercel --prod
cd admin && vercel --prod
```

After deploying backend, update `VITE_BACKEND_URL` in both frontend and admin Vercel environment variables to point to your live backend URL, then redeploy frontend and admin.

---

## Doctor approval flow

1. Doctor fills registration form with license number, speciality, fees and hospital
2. Account is created with status `pending`
3. Doctor cannot log in until approved
4. Admin reviews the application in the Pending Doctors section
5. Admin approves or rejects with a reason
6. On approval, doctor can log in and start accepting appointments

---

## Notes

- Voice input on AI chat works in Chrome and Edge only — Firefox doesn't support Web Speech API
- Cloudinary is used for all image uploads — profile photos and doctor images
- The AI chat works without any paid API — responses are rule-based, covering 15+ common conditions
- All doctor registrations from the self-signup form start as pending regardless

---

## Common issues

**`vercel` not found** — run `npm install -g vercel` first

**MongoDB connection error** — check your `MONGODB_URI` in `.env`, make sure your IP is whitelisted in MongoDB Atlas

**Images not uploading** — check your three Cloudinary environment variables are correct

**Doctor can't log in** — check admin panel, the account may still be pending approval

---