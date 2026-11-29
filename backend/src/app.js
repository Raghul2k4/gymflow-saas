const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const config = require('./config');
const { errorHandler } = require('./common/middleware');
const httpsEnforcement = require('./common/middleware/httpsEnforcement');

const authRoutes = require('./modules/auth/routes');
const gymRoutes = require('./modules/gym/routes');
const userRoutes = require('./modules/user/routes');
const subscriptionRoutes = require('./modules/subscription/routes');
const attendanceRoutes = require('./modules/attendance/routes');
const paymentRoutes = require('./modules/payment/routes');
const dashboardRoutes = require('./modules/dashboard/routes');
const auditRoutes = require('./modules/audit/routes');
const classRoutes = require('./modules/class/routes');
const staffRoutes = require('./modules/staff/routes');
const announcementRoutes = require('./modules/announcement/routes');
const feedbackRoutes = require('./modules/feedback/routes');
const faqRoutes = require('./modules/faq/routes');
const referralRoutes = require('./modules/referral/routes');
const gamificationRoutes = require('./modules/gamification/routes');

const app = express();

app.use(helmet());
app.use(httpsEnforcement);

app.use(cors({
  origin: true,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Too many requests from this IP, please try again later.',
});
app.use('/api', apiLimiter);

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: 'Too many login attempts, please try again later.',
});
app.use('/api/v1/auth/login', authLimiter);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/gyms', gymRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/subscriptions', subscriptionRoutes);
app.use('/api/v1/attendance', attendanceRoutes);
app.use('/api/v1/payments', paymentRoutes);
app.use('/api/v1/dashboard', dashboardRoutes);
app.use('/api/v1/audit', auditRoutes);
app.use('/api/v1/classes', classRoutes);
app.use('/api/v1/staff', staffRoutes);
app.use('/api/v1/announcements', announcementRoutes);
app.use('/api/v1/feedback', feedbackRoutes);
app.use('/api/v1/faq', faqRoutes);
app.use('/api/v1/referrals', referralRoutes);
app.use('/api/v1/gamification', gamificationRoutes);

app.get('/api/v1/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use(errorHandler);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

module.exports = app;
