const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const session = require('express-session');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Session middleware
app.use(session({
    secret: process.env.SESSION_SECRET || 'student-mgmt-secret-key',
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: false,
        maxAge: 1000 * 60 * 60 * 24 // 24 hours
    }
}));

// Auth Routes (no auth required)
const authRoutes = require('./routes/authRoutes');
app.use('/api/auth', authRoutes);

// Auth Middleware for protected routes
const { isAuthenticated } = require('./middleware/authMiddleware');

// Protected page route — redirect to login if not authenticated
app.get('/', (req, res) => {
    if (req.session && req.session.adminId) {
        res.sendFile(path.join(__dirname, 'public', 'index.html'));
    } else {
        res.redirect('/login.html');
    }
});

// Serve static files AFTER the root route so index.html doesn't get auto-served
app.use(express.static('public', { index: false }));

// Protected API Routes
const studentRoutes = require('./routes/studentRoutes');
app.use('/api/students', isAuthenticated, studentRoutes);

// Start Server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
