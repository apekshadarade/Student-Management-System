function isAuthenticated(req, res, next) {
    if (req.session && req.session.adminId) {
        return next();
    }
    res.status(401).json({ message: 'Unauthorized. Please log in.' });
}

module.exports = { isAuthenticated };
