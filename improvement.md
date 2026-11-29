# Gym SaaS v2 - Improvement Roadmap

Based on the current system architecture (Node.js/Express, React, React Native, MongoDB, Razorpay, JWT/argon2).

---

## 1. Functionality Improvements

### 1.1 Class/Slot Scheduling
- Add class scheduling module (yoga, HIIT, etc.) with instructor assignment
- Allow customers to book slots with capacity limits
- Waitlist system for full classes
- Recurring class templates (e.g., every Monday 7AM)

### 1.2 Staff Management
- Add staff role (trainers, receptionists) under admin
- Staff check-in/out for attendance tracking
- Assign instructors to specific classes

### 1.3 Notification System
- Email/SMS reminders for subscription expiry (3 days, 1 day before)
- Push notifications via Expo for mobile apps
- In-app notifications for check-in confirmations, payment success

### 1.4 Advanced Subscription Logic
- Pause/resume subscriptions (e.g., medical leave)
- Upgrade/downgrade plans with prorated billing
- Family/multi-member plans under one account
- Trial periods (free 7-day pass with QR check-in limit)

### 1.5 Reporting & Analytics
- Admin dashboard: revenue trends, attendance heatmaps, member retention
- SuperAdmin dashboard: platform-wide MRR, churn rate, gym onboarding funnel
- Export reports to PDF/Excel

---

## 2. Security Improvements

### 2.1 Authentication Hardening
- Add MFA (TOTP/email OTP) for admin and superAdmin logins
- Implement account lockout after 5 failed login attempts (with cooldown)
- Password complexity enforcement + expiry reminder (90 days for admins)

### 2.2 Data Protection
- Encrypt sensitive fields (phone, email) at rest using AES-256
- Sanitize all user inputs beyond Zod validation (DOMPurify for web)
- Add HTTPS enforcement in production (redirect HTTP → HTTPS)

### 2.3 Audit & Monitoring
- Audit log collection: store all critical actions (login, payment, user delete, QR regenerate)
- Failed login attempt tracking with IP-based rate limiting (beyond current express-rate-limit)
- Admin action logs visible to superAdmin (who did what, when)

### 2.4 QR Security Enhancements
- Add short-lived QR codes (auto-expire after 30 mins instead of manual regen)
- Bind QR validation to device fingerprint (prevent QR screenshot sharing)
- Add location validation (GPS check for mobile check-ins)

### 2.5 API Security
- Add request signing for Razorpay webhooks (verify `X-Razorpay-Signature`)
- Implement scope-based JWT (limit token permissions per role)
- Add CORS whitelist per gym (admin configures allowed domains)

---

## 3. UI Improvements

### 3.1 Design System Consistency
- Standardize purple gradient tokens (define in `tailwind.config.js` for reuse)
- Create shared component library (Button, Card, Modal) used across all 5 client apps
- Add loading skeletons instead of spinners for better perceived performance

### 3.2 Accessibility & Responsiveness
- Add ARIA labels to all form inputs and interactive elements
- Ensure WCAG 2.1 AA compliance (contrast ratios, keyboard navigation)
- Mobile-first responsive design for web apps (admin/customer/superadmin)

### 3.3 Dashboard Enhancements
- Add interactive charts (Recharts) for attendance, revenue, member growth
- Real-time stats via WebSocket (active members in gym right now)
- Customizable widget layout (drag-and-drop dashboard)

### 3.4 Dark/Light Mode
- Persist theme preference in `localStorage` + backend user profile
- Add system preference detection (`prefers-color-scheme`)
- Ensure all shadcn/ui components respect theme toggle

---

## 4. Admin Improvements

### 4.1 Gym Management Tools
- Add gym branding (logo, primary color) that reflects in customer apps
- Custom check-in rules (e.g., allow check-in only during staff hours)
- Bulk customer import (CSV upload) for easy onboarding

### 4.2 Customer Engagement
- In-app announcements (broadcast message to all gym members)
- Birthday/anniversary auto-greetings with discount coupons
- Referral program: existing member gets 1 free month per referral

### 4.3 Financial Tools
- Expense tracking module (rent, electricity, trainer salary)
- Profit & loss statement generator
- Tax invoice generation for Razorpay payments

### 4.4 Attendance Insights
- Identify inactive members (no check-in in 30 days) with re-engagement campaigns
- Peak hours analysis to optimize staff scheduling
- Member visit patterns (which days/times they prefer)

---

## 5. Customer Satisfaction

### 5.1 Mobile App Experience
- Offline QR check-in queue (sync when back online)
- Biometric login (FaceID/Fingerprint) via Expo LocalAuthentication
- Widget for home screen (quick check-in without opening app)

### 5.2 Self-Service Features
- Customer profile editing (update phone, emergency contact)
- Downloadable payment receipts and subscription history
- Pause subscription request (admin approves/rejects)

### 5.3 Feedback & Support
- In-app feedback form with rating (NPS score collection)
- FAQ/knowledge base section
- Live chat support (admin ↔ customer) via Socket.io

### 5.4 Gamification & Retention
- Streak counter (consecutive check-ins) with badges
- Milestone rewards (50 check-ins = free protein shake)
- Leaderboard (optional, privacy-toggleable) for friendly competition

### 5.5 Communication
- Member directory (opt-in) to connect with workout buddies
- Push notifications for new classes or gym announcements
- Personalized fitness tips based on attendance patterns

---

## Priority Implementation Order

| Phase | Focus | Key Items |
|-------|-------|-----------|
| Phase 1 | Security + Reliability | MFA, audit logs, QR expiry, HTTPS |
| Phase 2 | Admin Tools | Class scheduling, bulk import, announcements |
| Phase 3 | Customer Experience | Mobile enhancements, self-service, feedback |
| Phase 4 | Growth | Referral program, gamification, analytics |

---

*Last updated: 2026-05-02*
