const express = require('express');
const router = express.Router();

const authRoutes = require('./authRoutes');
const profileRoutes = require('./profileRoutes');
const pathRoutes = require('./pathRoutes');
const skillRoutes = require('./skillRoutes');
const doctorRoutes = require('./doctorRoutes');
const simulatorRoutes = require('./simulatorRoutes');
const radarRoutes = require('./radarRoutes');
const dontLearnRoutes = require('./dontLearnRoutes');
const dashboardRoutes = require('./dashboardRoutes');
const adminRoutes = require('./adminRoutes');
const onboardingRoutes = require('./onboardingRoutes');
const skillgraphRoutes = require('./skillgraphRoutes');
const careerRoutes = require('./careerRoutes');
const recommendationsRoutes = require('./recommendationsRoutes');

const authMiddleware = require('../middleware/auth');

router.use('/auth', authRoutes);

router.use('/profile', authMiddleware, profileRoutes);
router.use('/onboarding', authMiddleware, onboardingRoutes);
router.use('/path', authMiddleware, pathRoutes);
router.use('/skills', authMiddleware, skillRoutes);
router.use('/skillgraph', authMiddleware, skillgraphRoutes); // API spec alias for /skills/graph
router.use('/recommendations', authMiddleware, recommendationsRoutes);
router.use('/doctor', authMiddleware, doctorRoutes);
router.use('/simulator', authMiddleware, simulatorRoutes);
router.use('/career', authMiddleware, careerRoutes); // API spec alias (Career Time Machine)
router.use('/radar', authMiddleware, radarRoutes);
router.use('/dontlearn', authMiddleware, dontLearnRoutes);
router.use('/dashboard', authMiddleware, dashboardRoutes);
router.use('/admin', authMiddleware, adminRoutes);

module.exports = router;
