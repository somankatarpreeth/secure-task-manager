const express = require('express');
const authRoutes = require('./auth.routes');
const taskRoutes = require('./task.routes');

const router = express.Router();

// Aggregate routes under their version 1 namespace
router.use('/auth', authRoutes);
router.use('/tasks', taskRoutes);

module.exports = router;
