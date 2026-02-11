const bcrypt = require('bcryptjs');
const Admin = require('../models/adminModel');

exports.login = async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ message: 'Username and password are required' });
        }

        const admin = await Admin.findByUsername(username);
        if (!admin) {
            return res.status(401).json({ message: 'Invalid username or password' });
        }

        const isMatch = await bcrypt.compare(password, admin.password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid username or password' });
        }

        // Set session
        req.session.adminId = admin.id;
        req.session.adminUsername = admin.username;

        res.json({ message: 'Login successful', username: admin.username });
    } catch (err) {
        console.error('Login error:', err);
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.logout = (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error('Logout error:', err);
            return res.status(500).json({ message: 'Logout failed' });
        }
        res.clearCookie('connect.sid');
        res.json({ message: 'Logged out successfully' });
    });
};

exports.status = (req, res) => {
    if (req.session && req.session.adminId) {
        return res.json({ loggedIn: true, username: req.session.adminUsername });
    }
    res.json({ loggedIn: false });
};
