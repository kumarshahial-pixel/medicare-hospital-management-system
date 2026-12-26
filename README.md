# MediCare — Full-Stack Hospital Management System

![MERN Stack](https://img.shields.io/badge/Stack-MERN-0d9488?style=for-the-badge)
![React](https://img.shields.io/badge/React-18.3-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)

**MediCare** is a production-style, full-stack Hospital Management System built completely from scratch using the **MERN Stack** (MongoDB, Express.js, React.js, Node.js). It connects **Patients**, **Doctors**, and **Hospital Administrators** through dedicated role-based portals with real-time slot scheduling, double-booking prevention, digital prescriptions (PDF), medical records management, and server-verified Razorpay test-mode billing.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Folder Structure](#folder-structure)
- [Installation & Local Setup](#installation--local-setup)
- [Environment Variables](#environment-variables)
- [Demo Login Credentials (Local Development Only)](#demo-login-credentials-local-development-only)
- [API Overview](#api-overview)
- [Application Screenshots](#application-screenshots)
- [Future Improvements](#future-improvements)
- [Developer Information](#developer-information)

---

## Project Overview

Modern hospitals need a unified platform where patients can discover specialists and book conflict-free appointments, doctors can review clinical history and issue digital prescriptions, and administrators can oversee credentialing, departments, and revenue analytics. MediCare delivers all of these workflows end-to-end with JWT security, Mongoose schema validation, and automated PDF generation.

---

## Key Features

| Module | Capabilities |
| :--- | :--- |
| **Authentication & RBAC** | Patient registration, Doctor registration (pending admin approval), JWT auth, bcryptjs password hashing, rate limiting, and forgot/reset password flow. |
| **Patient Portal** | Dashboard overview, browse & search doctors by specialization, real-time slot booking, appointment history & cancellation, medical records, PDF prescriptions, Razorpay test-mode billing & PDF invoices. |
| **Doctor Portal** | Today's & upcoming schedule, approve/reject/complete appointments, assigned patient list & medical history, structured prescription builder, medical report uploads, weekly availability manager. |
| **Admin Portal** | Hospital KPIs (Patients, Doctors, Appointments, Revenue), Recharts revenue & status analytics, approve/reject doctor registrations, manage patients & departments, billing oversight. |
| **Double-Booking Prevention** | Enforced both in backend controller validation and via a MongoDB unique partial compound index on `(doctor, appointmentDate, timeSlot)`. |
| **PDF & Billing Engine** | Server-side `pdfkit` generation for Prescriptions & Tax Invoices, plus HMAC-SHA256 signature verification for Razorpay test-mode payments. |

---

## Technology Stack

- **Frontend:** React 18, Vite, Tailwind CSS, React Router DOM, Axios, Lucide React, Recharts, React Hot Toast
- **Backend:** Node.js, Express.js, MongoDB, Mongoose, JSON Web Tokens (JWT), bcryptjs, Helmet, CORS, Express Rate Limit, Multer, PDFKit, Razorpay SDK
- **Optional Integrations:** Cloudinary (medical report uploads with local `/uploads` fallback), SMTP email for password reset

---

## System Architecture

```text
+-----------------------+        REST API (JWT)        +------------------------+        Mongoose ODM        +-------------------+
|   React + Vite SPA    |  <------------------------>  |   Express.js Server    |  <---------------------->  |     MongoDB       |
|  (Patient/Doctor/     |   Axios + Bearer Token       |  Controllers, RBAC,    |   9 Schemas + Indexes    |  (medicare_hms)   |
|   Admin Dashboards)   |                              |  PDFKit, Razorpay HMAC |                            |                   |
+-----------------------+                              +------------------------+                            +-------------------+
```

---

## Folder Structure

```text
medicare-hospital-management-system/
├── backend/
│   ├── config/          # MongoDB & Cloudinary configuration
│   ├── controllers/     # Auth, Doctor, Appointment, Record, Prescription, Billing, Admin
│   ├── middleware/      # JWT protect/authorize, rate limiter, upload, error handler
│   ├── models/          # 9 Mongoose schemas (User, Doctor, Patient, Appointment, etc.)
│   ├── routes/          # Express REST API routers
│   ├── seed/            # Realistic demo data seeder
│   ├── services/        # Email / notification service
│   ├── utils/           # PDFKit generators for Prescriptions & Invoices
│   └── server.js        # Express application entry point
├── frontend/
│   ├── src/
│   │   ├── components/  # Navbar, Footer, ProtectedRoute, StatusBadge
│   │   ├── context/     # AuthContext
│   │   ├── layouts/     # DashboardLayout with responsive sidebar
│   │   ├── pages/       # Public, Patient, Doctor, and Admin pages
│   │   └── services/    # Axios API client
│   └── vite.config.js
├── docs/
│   └── screenshots/     # Real 1440x900 application screenshots
├── .env.example
├── .gitignore
└── README.md
```

---

## Installation & Local Setup

### Prerequisites
- Node.js (v18+ recommended)
- MongoDB running locally on `127.0.0.1:27017` (or a MongoDB Atlas URI)

### 1. Clone the Repository
```bash
git clone https://github.com/kumarshahial-pixel/medicare-hospital-management-system.git
cd medicare-hospital-management-system
```

### 2. Backend Setup
```bash
cd backend
npm install
cp ../.env.example .env   # Update MONGODB_URI and JWT_SECRET as needed
npm run seed              # Populates demo data (Admin, 6+1 Doctors, 10 Patients, Appointments, etc.)
npm start                 # Starts API server
```

### 3. Frontend Setup
```bash
cd ../frontend
npm install
npm run dev               # Starts Vite dev server at http://localhost:5173
```

---

## Environment Variables

See [`.env.example`](.env.example) for the complete list of backend and frontend environment variables (`PORT`, `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `CLOUDINARY_*`, `VITE_API_URL`). Never commit `.env` files to version control.

---

## Demo Login Credentials (Local Development Only)

> **Note:** The following accounts are seeded **demo data** for local testing and evaluation.

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@medicare.demo` | `Password123!` |
| **Doctor** | `aarav.mehta@medicare.demo` | `Password123!` |
| **Patient** | `rahul.verma@medicare.demo` | `Password123!` |

---

## API Overview

- `POST /api/auth/register/patient` & `POST /api/auth/register/doctor` — Registration
- `POST /api/auth/login` — JWT authentication
- `GET /api/doctors` & `GET /api/doctors/:id/slots?date=YYYY-MM-DD` — Doctor directory & live slots
- `POST /api/appointments` & `PATCH /api/appointments/:id/status` — Conflict-checked booking & status updates
- `GET/POST /api/medical-records` — Role-scoped clinical records & report uploads
- `GET/POST /api/prescriptions` & `GET /api/prescriptions/:id/pdf` — Prescriptions & PDF export
- `GET /api/billing/invoices`, `POST /api/billing/create-order`, `POST /api/billing/verify-payment`, `GET /api/billing/invoices/:id/pdf` — Billing & server-verified Razorpay test mode
- `GET /api/admin/stats`, `PATCH /api/admin/doctors/:id/status`, `GET/POST /api/admin/departments` — Admin management & analytics

---

## Application Screenshots

All screenshots below were captured directly from the running application at `1440x900` resolution.

### Homepage
![Homepage](docs/screenshots/homepage.png)

### Doctor Directory
![Doctor List](docs/screenshots/doctor-list.png)

### Login Page
![Login](docs/screenshots/login.png)

### Patient Dashboard
![Patient Dashboard](docs/screenshots/patient-dashboard.png)

### Appointments
![Appointments](docs/screenshots/appointments.png)

### Prescriptions
![Prescriptions](docs/screenshots/prescriptions.png)

### Medical Records
![Medical Records](docs/screenshots/medical-records.png)

### Billing & Razorpay Test Mode
![Billing](docs/screenshots/billing.png)

### Doctor Dashboard
![Doctor Dashboard](docs/screenshots/doctor-dashboard.png)

### Admin Analytics Dashboard
![Admin Dashboard](docs/screenshots/admin-dashboard.png)

---

## Future Improvements

- Real-time WebSocket notifications for appointment confirmations and live queue updates
- Integrated video teleconsultation room (WebRTC)
- Automated SMS/Email appointment reminders via Twilio & SendGrid
- Multi-branch hospital inventory and pharmacy stock tracking

---

## Developer Information

**Shahil Kumar** — *Full-Stack MERN Stack Developer*

- **GitHub:** [https://github.com/kumarshahial-pixel](https://github.com/kumarshahial-pixel)
- **Email:** [kumarshahial@gmail.com](mailto:kumarshahial@gmail.com)
- **Mobile:** `7482933897`

---

<p align="center">
  <strong>Designed &amp; Developed by Shahil Kumar | Full-Stack MERN Stack Developer</strong>
</p>
