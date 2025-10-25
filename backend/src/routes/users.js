const express = require('express');
const router = express.Router();
const { User } = require('../models');
const { authMiddleware } = require('../middleware/auth');


router.get('/me', authMiddleware, async (req, res) => {
    const user = await User.findByPk(req.user.id, { attributes: ['id', 'name', 'email', 'role', 'studentId'] });
    res.json(user);
});


router.get('/', authMiddleware, async (req, res) => {
    const users = await User.findAll({ attributes: ['id', 'name', 'email', 'role', 'studentId'] });
    res.json(users);
});

module.exports = router;
