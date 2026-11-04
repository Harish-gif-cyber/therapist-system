# Unfazed — Modern Practice Management Platform for Therapists

Unfazed is an end-to-end SaaS operating system for mental health professionals and therapists in India to manage their entire private practice — client acquisition, scheduling, advance payments, clinical notes, real-time communication, and business intelligence — all through one branded link they share with clients (e.g., `unfazed.in/dr-sharma`).

---

## 🏛 System Architecture & Design Principles

The application is structured as two sibling projects inside one parent directory:
1. **`unfazed-backend/`**: Node.js, Express, Mongoose, Socket.io, PDFKit, Nodemailer, Razorpay.
2. **`unfazed-frontend/`**: React 18, Vite, Tailwind CSS, Recharts, Lucide Icons.

### Core Architectural Principles:
1. **Centralized Entitlement Service (`src/services/entitlementService.js`)**:
   - Single source of truth for all tier-based feature gating (`canAccess(therapistId, featureKey)`).
   - No route or UI component checks subscription tier strings directly.
   - All caps and feature flags are configuration-driven via `SubscriptionTierConfig` (no hardcoded monetary values or limits).
2. **Strict Role-Restricted Clinical Documentation**:
   - `SessionNote` schema enforces a strict `type` field (`private` vs `shared`).
   - Private clinical notes are guaranteed to **NEVER** be returned by any client-facing portal route at the API and serializer layer.
3. **Double-Booking Prevention**:
   - Atomic time-window conflict checks at the database layer prevent overlapping appointments across timezones.
4. **Isolated Third-Party Integrations**:
   - Razorpay payment orders, webhook signatures, and automated GST tax invoice generation via PDFKit.
   - Event-driven notifications with WhatsApp layer queue/stub and Nodemailer.
5. **Real MongoDB Aggregation Pipelines**:
   - Analytics dashboard uses real MongoDB pipelines (`$match`, `$group`, `$facet`, `$dateToString`) instead of client-side computation.

---

## 📁 Folder Structure

```
major project 1/
├── unfazed-backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js                   // MongoDB connection + In-Memory fallback & autoseed
│   │   │   └── razorpay.js             // Razorpay gateway initialization
│   │   ├── models/
│   │   │   ├── Therapist.js
│   │   │   ├── Client.js
│   │   │   ├── Session.js
│   │   │   ├── SessionNote.js
│   │   │   ├── Availability.js
│   │   │   ├── Payment.js
│   │   │   ├── Package.js
│   │   │   ├── ClientPackage.js
│   │   │   ├── Lead.js
│   │   │   └── SubscriptionTierConfig.js
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── therapistController.js
│   │   │   ├── clientController.js
│   │   │   ├── schedulingController.js
│   │   │   ├── paymentController.js
│   │   │   ├── noteController.js
│   │   │   └── analyticsController.js
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── therapistRoutes.js
│   │   │   ├── clientRoutes.js
│   │   │   ├── schedulingRoutes.js
│   │   │   ├── paymentRoutes.js
│   │   │   ├── noteRoutes.js
│   │   │   └── analyticsRoutes.js
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js        // JWT verification
│   │   │   ├── entitlementMiddleware.js // Centralized canAccess check
│   │   │   └── errorHandler.js
│   │   ├── services/
│   │   │   ├── entitlementService.js    // canAccess(therapistId, featureKey)
│   │   │   ├── notificationService.js   // Event-driven WhatsApp/Email dispatch
│   │   │   ├── invoiceService.js        // PDFKit GST invoice generation
│   │   │   └── leadDistributionService.js
│   │   ├── sockets/
│   │   │   └── chatSocket.js            // Socket.io real-time chat & typing indicators
│   │   ├── utils/
│   │   │   └── generateSlug.js          // Unique slug generator
│   │   ├── app.js                       // Express app config
│   │   └── seed.js                      // Complete database seeder
│   ├── server.js                        // Server entry point
│   ├── .env
│   ├── .env.example
│   └── package.json
│
└── unfazed-frontend/
    ├── src/
    │   ├── api/
    │   │   └── axiosInstance.js         // Base axios config & auth interceptors
    │   ├── components/
    │   │   ├── common/                  // Navbar, Button, Modal, Loader, UpgradeModal
    │   │   ├── profile/                 // Hero, About, ServiceCard
    │   │   ├── scheduling/              // Calendar, SlotPicker
    │   │   ├── crm/                     // ClientTable, ClientCard
    │   │   ├── payments/                // CheckoutForm, InvoiceView
    │   │   ├── notes/                   // NoteEditor, SoapTemplate
    │   │   ├── chat/                    // ChatWindow, MessageBubble
    │   │   └── analytics/               // RevenueChart, StatCard
    │   ├── pages/
    │   │   ├── therapist/
    │   │   │   ├── Dashboard.jsx
    │   │   │   ├── Clients.jsx
    │   │   │   ├── Schedule.jsx
    │   │   │   ├── Notes.jsx
    │   │   │   └── Analytics.jsx
    │   │   ├── client/
    │   │   │   ├── BookingPage.jsx      // Public branded link /:slug
    │   │   │   ├── ClientPortal.jsx     // /portal/:clientId
    │   │   │   └── Payment.jsx
    │   │   └── auth/
    │   │       ├── Login.jsx
    │   │       └── Register.jsx
    │   ├── context/
    │   │   └── AuthContext.jsx
    │   ├── hooks/
    │   │   └── useEntitlement.js        // Frontend tier gating hook
    │   ├── routes/
    │   │   └── AppRoutes.jsx
    │   ├── App.jsx
    │   └── main.jsx
    ├── .env
    ├── package.json
    └── vite.config.js
```

---

## 🚀 Running the Project

### 1. Start the Backend API
```bash
cd unfazed-backend
npm run dev
```
- API will start on: `http://localhost:5000`
- Health check: `http://localhost:5000/api/health`
- The backend automatically connects to MongoDB (or starts the built-in MongoMemoryServer if an external MongoDB instance is not configured) and automatically seeds realistic test data!

### 2. Start the Frontend Application
```bash
cd unfazed-frontend
npm run dev
```
- Frontend will start on: `http://localhost:5173`

---

## 🔑 Pre-Seeded Test Accounts

| Persona | Name | Email | Password | Tier | Branded URL |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Pro Therapist** | Dr. Aditi Sharma | `aditi.sharma@example.com` | `password123` | **Pro** (All features unlocked) | `http://localhost:5173/dr-sharma` |
| **Starter Therapist** | Dr. Rohan Mehta | `rohan.mehta@example.com` | `password123` | **Starter** (Test limits & upgrade prompts) | `http://localhost:5173/dr-mehta` |

*Note: You can switch tiers at any time via the plan dropdown in the Navbar to immediately test and demonstrate tier gating!*

---

## 🧩 Module Breakdown & Features Implemented

### Module 1: Foundations — Auth, Profile & the Branded Link
- Therapist registration, login with bcrypt password hashing and JWT authentication.
- Automatic unique slug generation (`generateSlug.js`) with collision avoidance.
- Public branded profile at `/:slug` with Hero section, About, Specializations, and Service cards.
- Open Graph meta tags in `index.html`.

### Module 2: Scheduling System
- `Availability` model supporting recurring weekly templates, buffer times (5-20 min), and session durations (30/45/60/90 min).
- Client-facing timezone conversion and open slot calculation.
- Instant slot booking logic with double-booking prevention.

### Module 3: Client CRM & Intake
- Client database linked to therapist via foreign-key style references.
- Sortable, filterable client table with status badges and search.
- Individual client profile aggregating session history, billing, and notes.
- Compliance intake form & audited digital consent capture (timestamp + IP record).

### Module 4: Payments & Packages
- Advance payment Razorpay integration (`createOrder`, `verifyPayment`, `webhook`).
- Multi-session discount packages (3, 6, 12 sessions) with per-session rate and expiry tracking.
- Automated GST-compliant PDF invoice generation using PDFKit.

### Module 5: Clinical Documentation
- `SessionNote` schema with strict `private` vs `shared` access separation.
- Freeform rich note editor + structured SOAP (Subjective, Objective, Assessment, Plan) and DAP templates.
- API-level security guarantee: private notes are strictly filtered out on client portal routes.

### Module 6: Communication (Chat + Notifications)
- Real-time in-app chat between therapist and client via Socket.io.
- Typing indicators and delivered/read receipts.
- Event-driven `NotificationService` firing on booking confirmed, 24-hr reminder, and post-session follow-up.

### Module 7: Subscription Tiers, Entitlements & Analytics
- Dynamic `SubscriptionTierConfig` collection (Starter, Pro, Practice).
- Centralized `canAccess(therapistId, featureKey)` entitlement service gating active client limits, SOAP/DAP templates, and advanced analytics.
- Interactive Upgrade Modal displaying plan comparison and one-click upgrades.
- Analytics dashboard backed by MongoDB aggregation pipelines (`$group`, `$facet`, `$dateToString`).
