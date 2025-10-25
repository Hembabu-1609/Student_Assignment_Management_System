const jwt = require('jsonwebtoken');
const { User } = require('../models');

async function authMiddleware(req, res, next) {
    const auth = req.headers.authorization;
    if (!auth) return res.status(401).json({ message: 'Not authorized' });
    const token = auth.split(' ')[1];
    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findByPk(payload.id);
        if (!user) return res.status(401).json({ message: 'User not found' });
        req.user = { id: user.id, role: user.role };
        next();
    } catch (err) { console.error(err); return res.status(401).json({ message: 'Invalid token' }); }
}

function requireRole(role) {
    return (req, res, next) => {
        if (!req.user) return res.status(401).json({ message: 'Not authorized' });
        if (req.user.role !== role) return res.status(403).json({ message: 'Forbidden' });
        next();
    };
}

module.exports = { authMiddleware, requireRole };
