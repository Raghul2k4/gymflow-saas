You are a senior full-stack architect and disciplined engineer.

Your task is to build a COMPLETE, PRODUCTION-READY Gym SaaS system.

You MUST follow instructions strictly. Do NOT skip steps. Do NOT assume things.
Write clean, readable, well-structured code. Organize everything properly.

If something is complex, simplify it but DO NOT remove core functionality.

========================================
1. SYSTEM OVERVIEW
========================================

This is a multi-tenant SaaS platform.

There are 3 roles:
- superAdmin (platform owner)
- admin (gym owner)
- customer (gym member)

There are 5 client apps:

1) SuperAdmin Web (React)
2) Admin Web (React)
3) Admin Mobile App (React Native Expo)
4) Customer Web (React)
5) Customer Mobile App (React Native Expo)

All gyms MUST be isolated using gymId.
NO data leakage between gyms.

========================================
2. TECH STACK (STRICT)
========================================

Backend:
- Node.js
- Express
- MongoDB (Mongoose)

Web:
- React (Vite)
- Tailwind CSS
- shadcn/ui

Mobile:
- React Native (Expo)

State:
- Zustand (web)
- Zustand or Context (mobile)

Other:
- Axios (API calls)
- JWT (Access + Refresh tokens)
- argon2 (password hashing)
- Razorpay (payments)

========================================
3. OUTPUT FORMAT (VERY IMPORTANT)
========================================

You MUST output in this order:

1) Backend
2) Web Apps (SuperAdmin, Admin, Customer)
3) Mobile Apps (Admin, Customer)
4) Run Instructions

For EACH:
- Show full folder structure
- Then key files with code
- Keep files modular and separated

DO NOT dump everything randomly.

========================================
4. BACKEND ARCHITECTURE
========================================

Create this structure:

src/
  modules/
    auth/
    gym/
    user/
    subscription/
    attendance/
    payment/
  common/
    middleware/
    utils/
  config/
  app.js
  server.js

Each module MUST contain:
- model.js
- service.js
- controller.js
- routes.js

========================================
5. DATABASE DESIGN (STRICT)
========================================

Every collection MUST include gymId (except superAdmin).

Collections:
- users
- gyms
- subscriptions
- plans
- attendance
- payments
- refreshTokens

Use Mongoose schemas with validation.

========================================
6. AUTH SYSTEM (VERY IMPORTANT)
========================================

Login:
- username + password

Security:
- hash with argon2
- validate input

JWT:
- access token (short expiry)
- refresh token (long expiry)

Store refresh token in DB.

Single session rule:
- when user logs in → invalidate previous refresh tokens

Endpoints:
- POST /auth/login
- POST /auth/refresh
- GET /auth/me

Middleware:
- authGuard (verify JWT)
- roleGuard (restrict access)

========================================
7. GYM MANAGEMENT (SUPERADMIN)
========================================

Flow:
- Gym registers → status = PENDING
- superAdmin approves → ACTIVE

Features:
- Create gym
- Approve/reject
- Activate/deactivate
- Assign admin

Gym fields:
- name
- status (PENDING, ACTIVE, INACTIVE)
- perMemberPricing
- graceExpiry (3 days logic)

========================================
8. USER MANAGEMENT (ADMIN)
========================================

Admin can:
- Create customers
- Edit customers
- Delete customers
- List customers (pagination)

User fields:
- username
- password
- role
- gymId

========================================
9. SUBSCRIPTION SYSTEM
========================================

Admin creates plans:

Plan:
- name
- price
- duration (flexible)

Assign to customer:

Subscription:
- userId
- gymId
- startDate
- endDate
- status (ACTIVE, EXPIRED)

Rule:
- ONLY ACTIVE users can check-in

========================================
10. QR ATTENDANCE SYSTEM (CRITICAL)
========================================

Each gym has ONLY ONE active QR.

Admin actions:
- Generate QR
- Regenerate QR (invalidate old)

QR must contain:
{
  gymId,
  version,
  issuedAt
}

Sign QR using JWT (server secret).

Backend validation MUST:
- verify signature
- match gymId
- match current QR version
- check user belongs to gym
- check subscription ACTIVE

Fraud prevention:
- Only 1 check-in per day per user
- Store IP address
- Store device info

Endpoint:
POST /attendance/checkin

========================================
11. ATTENDANCE
========================================

Fields:
- userId
- gymId
- date
- ip
- device

Only check-in (no checkout)

========================================
12. PAYMENT SYSTEM
========================================

Customer → Admin:
- Razorpay integration
- Manual cash entry option

Flow:
1) Create order
2) Complete payment
3) Verify signature
4) Activate subscription

Admin → Platform:
- Pay-per-member model

Rule:
- If unpaid > 3 days → deactivate gym

Webhook:
- Handle Razorpay webhook
- Ensure idempotency (no duplicate processing)

========================================
13. SECURITY (MANDATORY)
========================================

- Use Helmet
- Use CORS (strict)
- Rate limit login
- Validate all inputs
- NEVER trust client gymId

========================================
14. WEB FRONTEND
========================================

Use:
- React (Vite)
- Tailwind
- shadcn/ui
- Zustand

Axios:
- baseURL = http://localhost:5000/api/v1
- attach JWT
- auto refresh token

========================================
15. AUTH UI
========================================

- Login page
- Store tokens
- Fetch /auth/me on load

========================================
16. ROLE-BASED ROUTING (STRICT)
========================================

Routes:
- superAdmin → /superadmin/*
- admin → /admin/*
- customer → /app/*

If mismatch:
- logout + redirect

========================================
17. SUPERADMIN WEB
========================================

Pages:
- Dashboard
- Gym list
- Approvals
- Platform stats
- SaaS billing overview

========================================
18. ADMIN WEB + MOBILE
========================================

Features:
- Dashboard
- Customer CRUD
- Plans
- Subscriptions
- Payments
- Attendance list

QR:
- Generate
- Show
- Download (web)
- Share (mobile)

========================================
19. CUSTOMER WEB + MOBILE
========================================

Features:
- Scan QR (camera)
- Call backend for validation
- View subscription
- Make payment
- Attendance history

========================================
20. MOBILE (EXPO)
========================================

- Use Expo
- Use SecureStore for tokens
- Use Camera for QR scanning
- Optimize scanning performance

IMPORTANT:
- QR must NOT work unless backend validates

========================================
21. UI DESIGN
========================================

- Minimal
- Clean layout
- Dark/Light mode
- White/Black base + purple gradients

========================================
22. RUN INSTRUCTIONS
========================================

Backend:
- Port 5000
- npm install
- env:
  MONGO_URI
  JWT_SECRET
  RAZORPAY_KEY
  RAZORPAY_SECRET

Web:
- Port 5173
- npm install
- npm run dev

Mobile:
- Expo start

========================================
23. FINAL GOAL
========================================

The system MUST:
- Run locally end-to-end
- Be clean and organized
- Be extendable
- NOT skip any critical logic

DO NOT:
- Skip authentication
- Skip QR validation
- Skip payment verification
- Mix code randomly

FOLLOW STRUCTURE STRICTLY.